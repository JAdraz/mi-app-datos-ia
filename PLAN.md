# Arquitectura del proyecto

- `index.html` define la página y sus estados de carga, resultado y error.
- `css/styles.css` contiene los temas claro y oscuro y el diseño adaptable.
- `js/theme.js` aplica el tema guardado en el navegador y gestiona el selector.
- `js/main.js` carga el CSV mediante HTTP y actualiza la interfaz.
- `js/csv.js` cuenta los registros de datos, excluyendo el encabezado y las líneas en blanco. Los saltos de línea dentro de campos entrecomillados forman parte del mismo registro.
- `ventas_saas_latam_2026.csv` es la fuente inicial de solo lectura.
- `netlify.toml` publica la raíz del repositorio sin un paso de compilación.

La limpieza y los KPIs se incorporarán como lógica de datos independiente de la interfaz. Los filtros y la gráfica por canal usarán los datos procesados. La carga de un CSV propio leerá el archivo en el navegador y reutilizará el procesamiento.

Para desarrollo local, ejecuta `python3 -m http.server 3000` desde la raíz y abre `http://localhost:3000/`. Netlify sirve los mismos archivos directamente.
