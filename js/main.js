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

function onClickTabla(e) {
  const btn = e.target.closest('.btn-eliminar');
  if (!btn) return;
  eliminarTransaccion(btn.dataset.id);
  // FIX: faltaba refrescar KPIs aca, solo pintaba la tabla
  refrescarTodo();
}

function refrescarTodo() {
  pintarKPIs(calcularTotales());
  pintarTabla();
}
