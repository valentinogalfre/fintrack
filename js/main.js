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
  poblarFiltroCategorias();
  sel('inputFecha').value = dayjs().format('YYYY-MM-DD');

  refrescarTodo();

  sel('inputTipo').addEventListener('change', e => poblarSelectCategorias(e.target.value));
  sel('formTransaccion').addEventListener('submit', onSubmitForm);
  sel('tablaMovs').addEventListener('click', onClickTabla);

  sel('filtroTipo').addEventListener('change', e => {
    setEstadoFiltros({ tipo: e.target.value });
    pintarTabla();
  });
  sel('filtroCategoria').addEventListener('change', e => {
    setEstadoFiltros({ categoriaId: e.target.value });
    pintarTabla();
  });

  document.querySelectorAll('th.ord').forEach(th => {
    th.addEventListener('click', () => {
      const sortBy = th.dataset.sort;
      const actual = getEstadoFiltros();
      const nuevoDir = actual.sortBy === sortBy && actual.sortDir === 'desc' ? 'asc' : 'desc';
      setEstadoFiltros({ sortBy, sortDir: nuevoDir });
      pintarTabla();
    });
  });
}

function onSubmitForm(e) {
  e.preventDefault();
  const form = e.target;
  const monto = parseFloat(form.monto.value);
  if (!monto || monto <= 0) {
    mostrarToast('Poné un monto válido', 'error');
    return;
  }
  agregarTransaccion({
    tipo: form.tipo.value,
    categoriaId: form.categoria.value,
    monto,
    descripcion: form.descripcion.value.trim(),
    fecha: form.fecha.value
  });
  mostrarToast('Transacción agregada', 'ok');
  form.reset();
  poblarSelectCategorias(sel('inputTipo').value);
  poblarFiltroCategorias();
  sel('inputFecha').value = dayjs().format('YYYY-MM-DD');
  refrescarTodo();
}

async function onClickTabla(e) {
  const btn = e.target.closest('.btn-eliminar');
  if (!btn) return;
  const ok = await confirmarEliminar();
  if (!ok) return;
  eliminarTransaccion(btn.dataset.id);
  mostrarToast('Movimiento eliminado', 'ok');
  refrescarTodo();
}

function refrescarTodo() {
  pintarKPIs(calcularTotales());
  pintarTabla();
  renderGrafico(gastosPorCategoria(categoriasGlobal));
}
