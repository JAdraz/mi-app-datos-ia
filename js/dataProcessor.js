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
  let discardedCount = 0;
  let activeMrr = 0;
  let totalCac = 0;
  let cancelledCount = 0;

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
      discardedCount += 1;
      continue;
    }

    for (const column of numericColumns) {
      row[column] = Number(row[column]);
    }

    customerIds.add(row.id_cliente);
    cleanRows.push(row);
    totalCac += row.cac_usd;
    if (row.estado === "Activo") {
      activeMrr += row.mrr_usd;
    } else {
      cancelledCount += 1;
    }
  }

  const cleanCount = cleanRows.length;
  return {
    cleanRows,
    discardedCount,
    activeMrr,
    averageCac: cleanCount ? totalCac / cleanCount : null,
    churnRate: cleanCount ? cancelledCount / cleanCount : null,
  };
}
