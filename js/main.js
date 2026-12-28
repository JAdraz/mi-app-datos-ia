import { processSalesData, summarizeSales } from "./dataProcessor.js";
import { renderChannelChart } from "./channelChart.js";

const rowCount = document.querySelector("#row-count");
const loadStatus = document.querySelector("#load-status");
const fileStatus = document.querySelector("#file-status");
const fileInput = document.querySelector("#csv-file");
const country = document.querySelector("#country");
const plan = document.querySelector("#plan");
const exampleUrl = new URL("../ventas_saas_latam_2026.csv", import.meta.url);
const number = new Intl.NumberFormat("es-419");
const usd = new Intl.NumberFormat("es-419", {
  style: "currency", currency: "USD", currencyDisplay: "code",
});
const percent = new Intl.NumberFormat("es-419", {
  style: "percent", maximumFractionDigits: 2,
});

let dataset;
let exampleCsv;
let loadVersion = 0;

function populateFilter(select, rows, key) {
  const values = [...new Set(rows.map((row) => row[key]))];
  values.sort((first, second) => first.localeCompare(second, "es"));
  select.replaceChildren(new Option("Todos", ""), ...values.map((value) => new Option(value)));
  select.disabled = values.length === 0;
}

function renderDashboard() {
  const matches = (row) => (!country.value || row.pais === country.value) &&
    (!plan.value || row.plan === plan.value);
  const rows = dataset.cleanRows.filter(matches);
  const discardedCount = dataset.discardedRows.filter(matches).length;
  const { activeMrr, averageCac, churnRate } = summarizeSales(rows);

  rowCount.textContent = number.format(rows.length + discardedCount);
  rowCount.hidden = false;
  loadStatus.textContent = country.value || plan.value
    ? "Registros del segmento seleccionado, incluidos los descartados que coinciden con los filtros."
    : "Registros antes de la limpieza, sin incluir el encabezado.";
  document.querySelector("#cleaning-counts").textContent =
    `${number.format(rows.length)} / ${number.format(discardedCount)}`;
  document.querySelector("#active-mrr").textContent = usd.format(activeMrr);
  document.querySelector("#average-cac").textContent =
    averageCac === null ? "Sin datos" : usd.format(averageCac);
  document.querySelector("#churn-rate").textContent =
    churnRate === null ? "Sin datos" : percent.format(churnRate);
  document.querySelector("#sales-kpis").hidden = false;
  document.querySelector("#channel-section").hidden = false;
  renderChannelChart(document.querySelector("#channel-chart"), rows, usd, percent);
}

async function loadDataset(read, name) {
  const version = ++loadVersion;
  fileStatus.textContent = "Cargando datos…";
  try {
    const csv = await read();
    if (version !== loadVersion) return;
    const processed = processSalesData(csv);
    dataset = processed;
    populateFilter(country, dataset.cleanRows, "pais");
    populateFilter(plan, dataset.cleanRows, "plan");
    document.querySelector("#source-name").textContent = name;
    renderDashboard();
    fileStatus.textContent = `Datos cargados de ${name}.`;
  } catch (error) {
    if (version !== loadVersion) return;
    fileStatus.textContent = error.message || "No se pudo leer el CSV.";
    if (!dataset) loadStatus.textContent = "Carga un CSV o vuelve a intentar con el ejemplo.";
  }
}

async function readExample() {
  if (exampleCsv !== undefined) return exampleCsv;
  const response = await fetch(exampleUrl);
  if (!response.ok) throw new Error("No se pudo cargar el CSV de ejemplo.");
  exampleCsv = await response.text();
  return exampleCsv;
}

function loadExample() {
  loadDataset(readExample, "ventas_saas_latam_2026.csv");
}

country.addEventListener("change", renderDashboard);
plan.addEventListener("change", renderDashboard);
document.querySelector("#reset-example").addEventListener("click", loadExample);
document.querySelector("#upload-csv").addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", () => {
  const [file] = fileInput.files;
  fileInput.value = "";
  if (file) loadDataset(() => file.text(), file.name);
});

loadExample();
