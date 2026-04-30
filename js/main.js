document.addEventListener('DOMContentLoaded', iniciar);

async function iniciar() {
  const [resCat, resMon] = await Promise.all([
    fetch('data/categorias.json'),
    fetch('data/monedas.json')
  ]);
  const categorias = await resCat.json();
  const monedas = await resMon.json();

  setCategorias(categorias);

  let usuario = storage.getUsuario();
  if (!usuario) {
    usuario = { nombre: 'Invitado', moneda: monedas[0] };
    storage.setUsuario(usuario);
  }
  setMoneda(usuario.moneda);
  sel('saludoUsuario').textContent = `Hola, ${usuario.nombre}`;

  setTransaccionesIniciales(storage.getTransacciones());

  poblarSelectCategorias(sel('inputTipo').value);
  sel('inputFecha').value = dayjs().format('YYYY-MM-DD');

  refrescarTodo();

  sel('inputTipo').addEventListener('change', e => poblarSelectCategorias(e.target.value));
  sel('formTransaccion').addEventListener('submit', onSubmitForm);
  sel('tablaMovs').addEventListener('click', onClickTabla);
}

function onSubmitForm(e) {
  e.preventDefault();
  const form = e.target;
  agregarTransaccion({
    tipo: form.tipo.value,
    categoriaId: form.categoria.value,
    monto: parseFloat(form.monto.value),
    descripcion: form.descripcion.value.trim(),
    fecha: form.fecha.value
  });
  form.reset();
  poblarSelectCategorias(sel('inputTipo').value);
  sel('inputFecha').value = dayjs().format('YYYY-MM-DD');
  refrescarTodo();
}

async function onClickTabla(e) {
  const btn = e.target.closest('.btn-eliminar');
  if (!btn) return;
  const ok = await confirmarEliminar();
  if (!ok) return;
  eliminarTransaccion(btn.dataset.id);
  refrescarTodo();
}

function refrescarTodo() {
  pintarKPIs(calcularTotales());
  pintarTabla();
}
