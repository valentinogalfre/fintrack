let categoriasGlobal = [];
let monedasGlobal = [];

document.addEventListener('DOMContentLoaded', iniciar);

async function iniciar() {
  const [resCat, resMon] = await Promise.all([
    fetch('data/categorias.json'),
    fetch('data/monedas.json')
  ]);
  categoriasGlobal = await resCat.json();
  monedasGlobal = await resMon.json();

  // si no hay usuario, le pongo uno por defecto por ahora
  let usuario = storage.getUsuario();
  if (!usuario) {
    usuario = { nombre: 'Invitado', moneda: monedasGlobal[0] };
    storage.setUsuario(usuario);
  }
  document.getElementById('saludoUsuario').textContent = `Hola, ${usuario.nombre}`;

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
