import { countDataRows } from "./csv.js";
import { processSalesData } from "./dataProcessor.js";

const rowCount = document.querySelector("#row-count");
const loadStatus = document.querySelector("#load-status");
const number = new Intl.NumberFormat("es-419");
const usd = new Intl.NumberFormat("es-419", {
  style: "currency", currency: "USD", currencyDisplay: "code",
});
const percent = new Intl.NumberFormat("es-419", {
  style: "percent", maximumFractionDigits: 2,
});

async function showSalesDashboard() {
  let csv;
  try {
    const response = await fetch(new URL("../ventas_saas_latam_2026.csv", import.meta.url));

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    csv = await response.text();
  } catch {
    loadStatus.textContent = "No se pudo cargar el CSV. Recarga la página para volver a intentarlo.";
    return;
  }

  rowCount.textContent = number.format(countDataRows(csv));
  rowCount.hidden = false;
  loadStatus.textContent = "Registros antes de la limpieza, sin incluir el encabezado.";

  try {
    const { cleanRows, discardedCount, activeMrr, averageCac, churnRate } = processSalesData(csv);
    document.querySelector("#cleaning-counts").textContent =
      `${number.format(cleanRows.length)} / ${number.format(discardedCount)}`;
    document.querySelector("#active-mrr").textContent = usd.format(activeMrr);
    document.querySelector("#average-cac").textContent =
      averageCac === null ? "Sin datos" : usd.format(averageCac);
    document.querySelector("#churn-rate").textContent =
      churnRate === null ? "Sin datos" : percent.format(churnRate);
    document.querySelector("#sales-kpis").hidden = false;
  } catch {
    loadStatus.textContent = "No se pudo procesar el CSV. Revisa las columnas del archivo.";
  }
}

showSalesDashboard();
