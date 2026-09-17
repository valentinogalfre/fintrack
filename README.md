# FinTrack

Hice este proyecto como entrega final del curso de JavaScript. Es un gestor de finanzas personales para anotar ingresos y gastos del día a día sin tener que abrir una planilla o usar una app gigante que termina sin usarse.

La idea era armar algo que use bien las cosas que vimos en la cursada: DOM, eventos, fetch, JSON, localStorage, librerías por CDN, y un mínimo de prolijidad visual para que no parezca un TP de la primera clase.

## Cómo correrlo

No tiene build ni dependencias para instalar. Es HTML, CSS y JS plano. Igual, abrirlo con doble click no funciona porque hay `fetch` a archivos locales y el navegador lo bloquea por CORS. Hace falta un servidor estático cualquiera.

Algunas opciones:

```
npx serve .
```

o desde Python:

```
python3 -m http.server 5500
```

Después entrás a `http://localhost:5500` y listo.

## Cómo se usa

La primera vez te pide un nombre y la moneda con la que vas a trabajar. Después podés cargar transacciones desde el formulario, ver los totales del mes en el dashboard, filtrar por tipo o categoría, y eliminar las que no quieras. Hay un gráfico de dona con los gastos por categoría que se actualiza solo, y un toggle de modo claro/oscuro arriba a la derecha.

Toda la data queda guardada en `localStorage`, así que si cerrás el navegador y volvés, sigue todo ahí.

## Librerías que usé

- Chart.js — para el gráfico de dona.
- SweetAlert2 — para el onboarding y la confirmación al borrar.
- Toastify-JS — para los avisos chiquitos arriba a la derecha.
- Day.js — para manejar fechas sin volverme loco con la API nativa.

Todas se cargan por CDN, no hay `node_modules`.

## Estructura

```
fintrack/
├── index.html
├── css/styles.css
├── js/
│   ├── main.js
│   ├── storage.js
│   ├── transacciones.js
│   ├── ui.js
│   └── grafico.js
└── data/
    ├── categorias.json
    ├── monedas.json
    └── tips.json
```

## Autor

Valentino — Curso de JavaScript.

## Flujo de trabajo

| Rama | Environment (GitHub) | Uso |
|---|---|---|
| `develop` (default) | `staging` | Integración: acá entran fixes y features, por PR o push directo. |
| `main` | `production` | Producción: solo recibe merges desde `develop`. |

**Promover a producción:** PR `develop → main` (o `git checkout main && git merge --ff-only develop && git push`).
