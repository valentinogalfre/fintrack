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
