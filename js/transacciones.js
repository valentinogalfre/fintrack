// crud de transacciones, persiste con storage

let transacciones = [];

function setTransaccionesIniciales(lista) {
  transacciones = Array.isArray(lista) ? lista : [];
}

function getTransacciones() {
  return transacciones;
}

function agregarTransaccion(tx) {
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
