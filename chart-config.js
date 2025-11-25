let progressChart;

function createChart(entries) {
  const ctx = document.getElementById('progressChart').getContext('2d');
  const weights = entries.map(e => ({ x: e.date, y: e.weight })).filter(w => w.y);

  if (progressChart) progressChart.destroy();

  progressChart = new Chart(ctx, {
    type: 'line',
    data: {
      datasets: [{
        label: 'Weight (kg)',
        data: weights,
        borderColor: '#4caf50',
        tension: 0.3,
        fill: false
      }]
    },
    options: {
      responsive: true,
      scales: {
        x: { type: 'time', time: { unit: 'day' } },
        y: { beginAtZero: false }
      }
    }
  });
}