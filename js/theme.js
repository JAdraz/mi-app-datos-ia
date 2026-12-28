// Aplica el tema antes de que el navegador pinte el panel.
const root = document.documentElement;
try {
  if (localStorage.getItem("theme") === "light") root.dataset.theme = "light";
} catch {
  // Si el almacenamiento está bloqueado, se conserva el tema oscuro.
}

document.addEventListener("DOMContentLoaded", () => {
  const selector = document.querySelector("#theme");
  selector.value = root.dataset.theme || "dark";
  selector.addEventListener("change", () => {
    root.dataset.theme = selector.value;
    try {
      localStorage.setItem("theme", selector.value);
    } catch {
      // El tema sigue activo durante esta visita.
    }
  });
});
