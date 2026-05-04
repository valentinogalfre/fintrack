// helpers de DOM, formato y notificaciones

const sel = id => document.getElementById(id);

let monedaActual = { codigo: 'ARS', simbolo: '$' };
let categoriasGlobal = [];
let estadoFiltros = {
  tipo: 'todos',
  categoriaId: 'todas',
  sortBy: 'fecha',
  sortDir: 'desc'
};

function setMoneda(m) {
  if (m) monedaActual = m;
}

function setCategorias(cats) {
  categoriasGlobal = cats;
}

function formatearMonto(n) {
  const valor = Number(n) || 0;
  return monedaActual.simbolo + ' ' + valor.toLocaleString('es-AR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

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

async function pedirOnboarding(monedas) {
  const wrapper = document.createElement('div');
  const inputNombre = document.createElement('input');
  inputNombre.id = 'swalNombre';
  inputNombre.className = 'swal2-input';
  inputNombre.placeholder = 'Tu nombre';
  inputNombre.maxLength = 20;

  const selectMoneda = document.createElement('select');
  selectMoneda.id = 'swalMoneda';
  selectMoneda.className = 'swal2-select';
  for (const m of monedas) {
    const opt = document.createElement('option');
    opt.value = m.codigo;
    opt.textContent = `${m.codigo} — ${m.nombre}`;
    selectMoneda.appendChild(opt);
  }
  wrapper.append(inputNombre, selectMoneda);

  const { value } = await Swal.fire({
    title: 'Bienvenido a FinTrack',
    html: wrapper,
    confirmButtonText: 'Empezar',
    confirmButtonColor: '#10b981',
    background: '#161c24',
    color: '#f1f5f4',
    allowOutsideClick: false,
    preConfirm: () => {
      const nombre = document.getElementById('swalNombre').value.trim();
      const codigo = document.getElementById('swalMoneda').value;
      if (!nombre) {
        Swal.showValidationMessage('Necesito un nombre');
        return false;
      }
      return { nombre, codigo };
    }
  });

  if (!value) return null;
  const moneda = monedas.find(m => m.codigo === value.codigo);
  return { nombre: value.nombre, moneda };
}

function pintarSaludo(nombre) {
  sel('saludoUsuario').textContent = `Hola, ${nombre}`;
}

function pintarTip(tips) {
  if (!tips || !tips.length) return;
  const random = tips[Math.floor(Math.random() * tips.length)];
  sel('tipBanner').textContent = '💡 ' + random;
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
  if (t.descripcion) {
    tdDesc.textContent = t.descripcion;
  } else {
    tdDesc.textContent = '—';
    tdDesc.style.color = 'var(--muted)';
  }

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

function aplicarTema(tema) {
  if (tema === 'claro') document.body.classList.add('claro');
  else document.body.classList.remove('claro');
}

function setEstadoFiltros(parcial) {
  estadoFiltros = { ...estadoFiltros, ...parcial };
}

function getEstadoFiltros() {
  return estadoFiltros;
}
