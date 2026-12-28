import { countDataRows } from "./csv.js";

const rowCount = document.querySelector("#row-count");
const loadStatus = document.querySelector("#load-status");

async function showRawRowCount() {
  try {
    const response = await fetch(new URL("../ventas_saas_latam_2026.csv", import.meta.url));

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const count = countDataRows(await response.text());
    rowCount.textContent = new Intl.NumberFormat("es-419").format(count);
    rowCount.hidden = false;
    loadStatus.textContent = "Registros antes de la limpieza, sin incluir el encabezado.";
  } catch {
    loadStatus.textContent = "No se pudo cargar el CSV. Recarga la página para volver a intentarlo.";
  }
}

showRawRowCount();
