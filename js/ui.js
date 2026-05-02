// helpers de DOM

const sel = id => document.getElementById(id);

let categoriasGlobal = [];
let monedaActual = { simbolo: '$' };
let estadoFiltros = {
  tipo: 'todos',
  categoriaId: 'todas',
  sortBy: 'fecha',
  sortDir: 'desc'
};

function setEstadoFiltros(parcial) {
  estadoFiltros = { ...estadoFiltros, ...parcial };
}

function getEstadoFiltros() {
  return estadoFiltros;
}

function setCategorias(cats) { categoriasGlobal = cats; }
function mostrarToast(msg, tipo) {
  const colores = {
    ok: '#10b981',
    error: '#ef4444',
    info: '#3b82f6'
  };
  Toastify({
    text: msg,
    duration: 2600,
    gravity: 'top',
    position: 'right',
    stopOnFocus: true,
    style: {
      background: colores[tipo] || colores.info,
      color: '#fff',
      fontFamily: 'Inter, sans-serif',
      borderRadius: '8px'
    }
  }).showToast();
}

function setMoneda(m) { if (m) monedaActual = m; }

function formatearMonto(n) {
  const valor = Number(n) || 0;
  return monedaActual.simbolo + ' ' + valor.toLocaleString('es-AR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function poblarSelectCategorias(tipo) {
  const select = sel('inputCategoria');
  select.replaceChildren();
  const filtradas = categoriasGlobal.filter(c => c.tipo === tipo);
  for (const c of filtradas) {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = `${c.icono} ${c.nombre}`;
    select.appendChild(opt);
  }
}

function pintarTabla() {
  const tbody = sel('tablaMovs');
  const lista = filtrarYOrdenar(estadoFiltros);
  tbody.replaceChildren();

  if (lista.length === 0) {
    sel('tablaVacia').style.display = 'block';
    return;
  }
  sel('tablaVacia').style.display = 'none';

  for (const t of lista) {
    tbody.appendChild(filaTransaccion(t));
  }
}

function filaTransaccion(t) {
  const cat = categoriasGlobal.find(c => c.id === t.categoriaId);
  const tr = document.createElement('tr');

  const tdFecha = document.createElement('td');
  tdFecha.textContent = dayjs(t.fecha).format('DD/MM/YYYY');

  const tdTipo = document.createElement('td');
  const badge = document.createElement('span');
  badge.className = `badge ${t.tipo}`;
  badge.textContent = t.tipo;
  tdTipo.appendChild(badge);

  const tdCat = document.createElement('td');
  tdCat.textContent = cat ? `${cat.icono} ${cat.nombre}` : '—';

  const tdDesc = document.createElement('td');
  tdDesc.textContent = t.descripcion || '—';

  const tdMonto = document.createElement('td');
  tdMonto.className = t.tipo === 'ingreso' ? 'verde' : 'rojo';
  const signo = t.tipo === 'ingreso' ? '+ ' : '- ';
  tdMonto.textContent = signo + formatearMonto(t.monto);

  const tdAcc = document.createElement('td');
  const btn = document.createElement('button');
  btn.className = 'btn-eliminar';
  btn.dataset.id = t.id;
  btn.textContent = 'Borrar';
  tdAcc.appendChild(btn);

  tr.append(tdFecha, tdTipo, tdCat, tdDesc, tdMonto, tdAcc);
  return tr;
}

function pintarKPIs(totales) {
  sel('saldoTotal').textContent = formatearMonto(totales.saldo);
  sel('ingresosMes').textContent = formatearMonto(totales.ingresosMes);
  sel('gastosMes').textContent = formatearMonto(totales.gastosMes);
  const balanceEl = sel('balanceMes');
  balanceEl.textContent = formatearMonto(totales.balanceMes);
  balanceEl.classList.remove('verde', 'rojo');
  if (totales.balanceMes > 0) balanceEl.classList.add('verde');
  else if (totales.balanceMes < 0) balanceEl.classList.add('rojo');
}

async function confirmarEliminar() {
  const r = await Swal.fire({
    title: '¿Eliminar transacción?',
    text: 'No se puede deshacer.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Sí, borrar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#ef4444',
    cancelButtonColor: '#3b82f6',
    background: '#161c24',
    color: '#f1f5f4'
  });
  return r.isConfirmed;
}


function poblarFiltroCategorias() {
  const select = sel('filtroCategoria');
  // dejo la primera opcion fija
  select.replaceChildren();
  const def = document.createElement('option');
  def.value = 'todas';
  def.textContent = 'Todas las categorías';
  select.appendChild(def);
  for (const c of categoriasGlobal) {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = `${c.icono} ${c.nombre}`;
    select.appendChild(opt);
  }
}
