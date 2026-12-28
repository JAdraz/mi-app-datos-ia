import { csvRecords } from "./csv.js";

const numericColumns = [
  "descuento_pct", "mrr_usd", "cac_usd", "meses_activo", "ingresos_acumulados_usd",
];
const requiredColumns = [
  "id_cliente", "fecha_alta", "pais", "canal_adquisicion", "plan", "estado",
  ...numericColumns,
];

function parseFields(record) {
  const source = record + ",";
  const field = /[ \t]*(?:"((?:[^"]|"")*)"[ \t]*|([^",]*)),/y;
  const values = [];

  while (field.lastIndex < source.length) {
    const match = field.exec(source);
    if (!match) return [];
    values.push((match[1]?.replaceAll('""', '"') ?? match[2]).trim());
  }
  return values;
}

export function processSalesData(csv) {
  const records = csvRecords(csv.replace(/^\uFEFF/, ""));
  const header = parseFields(records.next().value ?? "");
  if (new Set(header).size !== header.length ||
      !requiredColumns.every((column) => header.includes(column))) {
    throw new Error("El CSV no contiene las columnas de ventas requeridas.");
  }

  const cleanRows = [];
  const customerIds = new Set();
  const discardedRows = [];

  for (const record of records) {
    const values = parseFields(record);
    const row = Object.fromEntries(header.map((column, index) => [column, values[index]]));
    if (values.length !== header.length ||
        requiredColumns.some((column) => !row[column]) ||
        !["Activo", "Cancelado"].includes(row.estado) ||
        numericColumns.some((column) => {
          const value = Number(row[column]);
          return !Number.isFinite(value) || value < 0;
        }) ||
        customerIds.has(row.id_cliente)) {
      discardedRows.push({ pais: row.pais, plan: row.plan });
      continue;
    }

    for (const column of numericColumns) {
      row[column] = Number(row[column]);
    }

    customerIds.add(row.id_cliente);
    cleanRows.push(row);
  }

  return { cleanRows, discardedRows, discardedCount: discardedRows.length, ...summarizeSales(cleanRows) };
}

export function summarizeSales(rows) {
  let activeMrr = 0;
  let totalCac = 0;
  let cancelledCount = 0;
  let revenue = 0;

  for (const row of rows) {
    totalCac += row.cac_usd;
    revenue += row.ingresos_acumulados_usd;
    if (row.estado === "Activo") {
      activeMrr += row.mrr_usd;
    } else {
      cancelledCount += 1;
    }
  }

  const cleanCount = rows.length;
  return {
    revenue,
    totalCac,
    activeMrr,
    averageCac: cleanCount ? totalCac / cleanCount : null,
    churnRate: cleanCount ? cancelledCount / cleanCount : null,
  };
}
