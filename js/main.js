let categoriasGlobal = [];

document.addEventListener('DOMContentLoaded', iniciar);

async function iniciar() {
  const res = await fetch('data/categorias.json');
  categoriasGlobal = await res.json();

  poblarSelectCategorias(document.getElementById('inputTipo').value);

  document.getElementById('inputTipo').addEventListener('change', e => {
    poblarSelectCategorias(e.target.value);
  });

  document.getElementById('formTransaccion').addEventListener('submit', (e) => {
    e.preventDefault();
  });
}

function poblarSelectCategorias(tipo) {
  const select = document.getElementById('inputCategoria');
  select.replaceChildren();
  const filtradas = categoriasGlobal.filter(c => c.tipo === tipo);
  for (const c of filtradas) {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = `${c.icono} ${c.nombre}`;
    select.appendChild(opt);
  }
}
