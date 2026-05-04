// punto de entrada, ata todo

document.addEventListener('DOMContentLoaded', iniciar);

async function iniciar() {
  aplicarTema(storage.getTema());

  // arranco cargando los json en paralelo
  let categorias, monedas, tips;
  try {
    const [resCat, resMon, resTips] = await Promise.all([
      fetch('data/categorias.json'),
      fetch('data/monedas.json'),
      fetch('data/tips.json')
    ]);
    categorias = await resCat.json();
    monedas = await resMon.json();
    tips = await resTips.json();
  } catch (e) {
    mostrarToast('No pude cargar los datos iniciales', 'error');
    return;
  }

  setCategorias(categorias);

  // si no hay usuario arranco onboarding
  let usuario = storage.getUsuario();
  if (!usuario) {
    const nuevo = await pedirOnboarding(monedas);
    if (nuevo) {
      usuario = nuevo;
      storage.setUsuario(usuario);
      mostrarToast(`Bienvenido, ${usuario.nombre}!`, 'ok');
    } else {
      // si cancela uso un default
      usuario = { nombre: 'Invitado', moneda: monedas[0] };
      storage.setUsuario(usuario);
    }
  }

  setMoneda(usuario.moneda);
  pintarSaludo(usuario.nombre);
  pintarTip(tips);

  // levanto data persistida
  setTransaccionesIniciales(storage.getTransacciones());

  poblarSelectCategorias(sel('inputTipo').value);
  poblarFiltroCategorias();

  // fecha por defecto = hoy
  sel('inputFecha').value = dayjs().format('YYYY-MM-DD');

  refrescarTodo();

  // listeners
  sel('inputTipo').addEventListener('change', e => {
    poblarSelectCategorias(e.target.value);
  });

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

  sel('toggleTema').addEventListener('click', () => {
    const actual = storage.getTema();
    const nuevo = actual === 'oscuro' ? 'claro' : 'oscuro';
    storage.setTema(nuevo);
    aplicarTema(nuevo);
  });
}

function onSubmitForm(e) {
  e.preventDefault();
  const form = e.target;
  const data = {
    tipo: form.tipo.value,
    categoriaId: form.categoria.value,
    monto: parseFloat(form.monto.value),
    descripcion: form.descripcion.value.trim(),
    fecha: form.fecha.value
  };

  if (!data.monto || data.monto <= 0) {
    mostrarToast('Poné un monto válido', 'error');
    return;
  }
  if (!data.fecha) {
    mostrarToast('Falta la fecha', 'error');
    return;
  }

  agregarTransaccion(data);
  mostrarToast('Transacción agregada', 'ok');

  form.reset();
  poblarSelectCategorias(sel('inputTipo').value);
  sel('inputFecha').value = dayjs().format('YYYY-MM-DD');

  refrescarTodo();
}

async function onClickTabla(e) {
  const btn = e.target.closest('.btn-eliminar');
  if (!btn) return;
  const id = btn.dataset.id;
  const ok = await confirmarEliminar();
  if (!ok) return;
  eliminarTransaccion(id);
  mostrarToast('Movimiento eliminado', 'ok');
  refrescarTodo();
}

// TODO: ver si separo refrescarTodo en pintar/calcular cuando crezca
function refrescarTodo() {
  pintarKPIs(calcularTotales());
  pintarTabla();
  renderGrafico(gastosPorCategoria(categoriasGlobal));
}
