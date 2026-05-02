// dona de gastos por categoria

let chartInstance = null;

const PALETA = [
  '#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6',
  '#06b6d4', '#ec4899', '#84cc16', '#f97316', '#64748b'
];

function renderGrafico(datos) {
  const canvas = document.getElementById('graficoCategorias');
  const empty = document.getElementById('emptyChart');

  if (!datos.data.length) {
    if (chartInstance) {
      chartInstance.destroy();
      chartInstance = null;
    }
    empty.style.display = 'block';
    canvas.style.display = 'none';
    return;
  }

  empty.style.display = 'none';
  canvas.style.display = 'block';

  if (chartInstance) {
    chartInstance.data.labels = datos.labels;
    chartInstance.data.datasets[0].data = datos.data;
    chartInstance.update();
    return;
  }

  chartInstance = new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels: datos.labels,
      datasets: [{
        data: datos.data,
        backgroundColor: PALETA,
        borderColor: '#161c24',
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: '#8b95a3', font: { size: 11 } }
        }
      }
    }
  });
}
