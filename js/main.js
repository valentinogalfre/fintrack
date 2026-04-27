// listener basico del formulario
// despues vamos a cargar las categorias desde un json

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('formTransaccion');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    // todavia no hay logica de guardado
  });
});
