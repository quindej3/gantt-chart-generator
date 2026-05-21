let tasks = [
  { name: 'Project kickoff', start: '2024-01-01', end: '2024-01-05', status: 'completed' },
  { name: 'Requirements gathering', start: '2024-01-06', end: '2024-01-15', status: 'completed' },
  { name: 'System design', start: '2024-01-16', end: '2024-01-28', status: 'in progress' },
  { name: 'Development', start: '2024-01-29', end: '2024-02-20', status: 'not started' },
  { name: 'Testing & QA', start: '2024-02-21', end: '2024-03-05', status: 'not started' },
];

let chartInstance = null;

const statusColors = {
  'not started': '#378ADD',
  'in progress': '#EF9F27',
  'completed': '#639922',
  'delayed': '#E24B4A',
};

const statusBg = {
  'not started': '#E6F1FB',
  'in progress': '#FAEEDA',
  'completed': '#EAF3DE',
  'delayed': '#FCEBEB',
};

const statusText = {
  'not started': '#185FA5',
  'in progress': '#854F0B',
  'completed': '#3B6D11',
  'delayed': '#A32D2D',
};

function addTask() {
  const name = document.getElementById('task-name').value.trim();
  const start = document.getElementById('task-start').value;
  const end = document.getElementById('task-end').value;
  const status = document.getElementById('task-status').value;

  if (!name || !start || !end) {
    alert('Please fill in task name, start date, and end date.');
    return;
  }
  if (end < start) {
    alert('End date must be after start date.');
    return;
  }

  tasks.push({ name, start, end, status });
  document.getElementById('task-name').value = '';
  document.getElementById('task-start').value = '';
  document.getElementById('task-end').value = '';
  render();
}

function removeTask(i) {
  tasks.splice(i, 1);
  render();
}

function render() {
  renderList();
  renderChart();
  updateStats();
}

function renderList() {
  const el = document.getElementById('task-list');
  if (tasks.length === 0) { el.innerHTML = ''; return; }

  el.innerHTML = tasks.map((t, i) => `
    <div class="task-item">
      <span class="task-name">${t.name}</span>
      <span class="task-date">${t.start}</span>
      <span class="task-arrow">→</span>
      <span class="task-date">${t.end}</span>
      <span class="status-pill" style="background:${statusBg[t.status]}; color:${statusText[t.status]};">${t.status}</span>
      <button class="del-btn" onclick="removeTask(${i})">Remove</button>
    </div>
  `).join('');
}

function renderChart() {
  const wrap = document.getElementById('chart-wrap');
  const empty = document.getElementById('empty-state');

  if (tasks.length === 0) {
    wrap.style.display = 'none';
    empty.style.display = 'block';
    return;
  }

  wrap.style.display = 'block';
  empty.style.display = 'none';

  const allDates = tasks.flatMap(t => [new Date(t.start), new Date(t.end)]);
  const minDate = new Date(Math.min(...allDates));
  const maxDate = new Date(Math.max(...allDates));
  const totalDays = Math.ceil((maxDate - minDate) / 86400000) + 1;

  const canvas = document.getElementById('gantt');
  canvas.height = Math.max(tasks.length * 44 + 60, 120);

  const data = tasks.map(t => {
    const s = Math.ceil((new Date(t.start) - minDate) / 86400000);
    const dur = Math.ceil((new Date(t.end) - new Date(t.start)) / 86400000) + 1;
    return { x: [s, s + dur], color: statusColors[t.status] };
  });

  if (chartInstance) { chartInstance.destroy(); }

  chartInstance = new Chart(canvas, {
    type: 'bar',
    data: {
      labels: tasks.map(t => t.name),
      datasets: [
        {
          label: 'offset',
          data: data.map(d => d.x[0]),
          backgroundColor: 'transparent',
          borderColor: 'transparent',
          borderWidth: 0,
        },
        {
          label: 'duration',
          data: data.map(d => d.x[1] - d.x[0]),
          backgroundColor: data.map(d => d.color),
          borderRadius: 4,
          borderSkipped: false,
        }
      ]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              if (ctx.datasetIndex === 0) return null;
              const t = tasks[ctx.dataIndex];
              return ` ${t.start} to ${t.end} (${ctx.parsed.x} days)`;
            }
          }
        }
      },
      scales: {
        x: {
          stacked: true,
          min: 0,
          max: totalDays,
          ticks: {
            callback: (val) => {
              const d = new Date(minDate);
              d.setDate(d.getDate() + val);
              return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            },
            maxTicksLimit: 8,
            color: '#888',
            font: { size: 11 }
          },
          grid: { color: 'rgba(0,0,0,0.06)' }
        },
        y: {
          stacked: true,
          ticks: { color: '#888', font: { size: 12 } },
          grid: { display: false }
        }
      }
    }
  });
}

function updateStats() {
  document.getElementById('stat-total').textContent = tasks.length;

  if (tasks.length === 0) {
    document.getElementById('stat-duration').textContent = '— days';
    return;
  }

  const allDates = tasks.flatMap(t => [new Date(t.start), new Date(t.end)]);
  const days = Math.ceil((Math.max(...allDates) - Math.min(...allDates)) / 86400000) + 1;
  document.getElementById('stat-duration').textContent = days + ' days';
}

render();
