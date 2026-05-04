// modulo central de transacciones
// trabaja contra el array que vive en memoria y persiste con storage

let transacciones = [];

function setTransaccionesIniciales(lista) {
  transacciones = Array.isArray(lista) ? lista : [];
}

function getTransacciones() {
  return transacciones;
}

function agregarTransaccion(tx) {
  // genero un id simple basado en timestamp + random
  const nueva = {
    id: Date.now() + '-' + Math.floor(Math.random() * 1000),
    tipo: tx.tipo,
    categoriaId: tx.categoriaId,
    monto: Number(tx.monto),
    descripcion: tx.descripcion || '',
    fecha: tx.fecha
  };
  transacciones.push(nueva);
  storage.setTransacciones(transacciones);
  return nueva;
}

function eliminarTransaccion(id) {
  transacciones = transacciones.filter(t => t.id !== id);
  storage.setTransacciones(transacciones);
}

// devuelve totales generales y los del mes en curso
function calcularTotales() {
  const mes = dayjs().format('YYYY-MM');

  let saldo = 0;
  let ingresosMes = 0;
  let gastosMes = 0;

  for (const t of transacciones) {
    const monto = Number(t.monto) || 0;
    if (t.tipo === 'ingreso') saldo += monto;
    else saldo -= monto;

    if (t.fecha && t.fecha.startsWith(mes)) {
      if (t.tipo === 'ingreso') ingresosMes += monto;
      else gastosMes += monto;
    }
  }

  return {
    saldo,
    ingresosMes,
    gastosMes,
    balanceMes: ingresosMes - gastosMes
  };
}

// agrupa los gastos por categoria, devuelve labels y data para chart.js
function gastosPorCategoria(categorias) {
  const acum = {};
  for (const t of transacciones) {
    if (t.tipo !== 'gasto') continue;
    acum[t.categoriaId] = (acum[t.categoriaId] || 0) + Number(t.monto);
  }
  const labels = [];
  const data = [];
  for (const id in acum) {
    const cat = categorias.find(c => c.id === id);
    labels.push(cat ? cat.nombre : id);
    data.push(acum[id]);
  }
  return { labels, data };
}

// aplica filtros y ordenamiento, devuelve copia nueva
function filtrarYOrdenar(opciones) {
  const { tipo, categoriaId, sortBy, sortDir } = opciones;
  let lista = [...transacciones];

  if (tipo && tipo !== 'todos') {
    lista = lista.filter(t => t.tipo === tipo);
  }
  if (categoriaId && categoriaId !== 'todas') {
    lista = lista.filter(t => t.categoriaId === categoriaId);
  }

  const dir = sortDir === 'asc' ? 1 : -1;
  if (sortBy === 'monto') {
    lista.sort((a, b) => (a.monto - b.monto) * dir);
  } else {
    lista.sort((a, b) => (a.fecha < b.fecha ? -1 : 1) * dir);
  }
  return lista;
}
