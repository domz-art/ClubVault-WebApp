const message = document.getElementById('message');
const content = document.getElementById('content');
const eventId = new URLSearchParams(window.location.search).get('id');
const ANSWER_CLASSES = { available: 'text-success', unavailable: 'text-danger', 'no response': 'text-secondary' };

function showMessage(text, type) {
  message.textContent = text;
  message.className = 'alert alert-' + type;
}

function addCell(row, text) {
  const cell = document.createElement('td');
  cell.textContent = text;
  row.appendChild(cell);
  return cell;
}

function showEventInfo(event) {
  document.getElementById('eventTitle').textContent = event.title;
  const when = new Date(event.startTime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
  const against = event.opponent ? ' against ' + event.opponent : '';
  document.getElementById('eventInfo').textContent = when + ', ' + event.location + against;
}

function renderAvailability(data) {
  const body = document.getElementById('availabilityBody');
  body.replaceChildren();
  document.getElementById('noSquadText').classList.toggle('d-none', data.answers.length > 0);
  document.getElementById('availableCount').textContent = data.availableCount + ' of ' + data.answers.length + ' available';
  data.answers.forEach((answer) => {
    const row = document.createElement('tr');
    addCell(row, answer.fullName);
    addCell(row, answer.position || '');
    const status = addCell(row, answer.status);
    status.className = 'text-capitalize ' + ANSWER_CLASSES[answer.status];
    addCell(row, answer.reason || '');
    body.appendChild(row);
  });
}

function renderAttendance(data) {
  const body = document.getElementById('attendanceBody');
  const started = new Date(data.event.startTime) <= new Date();
  body.replaceChildren();
  document.getElementById('notStartedText').classList.toggle('d-none', started);
  document.getElementById('attendanceButton').disabled = !started || data.attendance.length === 0;
  data.attendance.forEach((mark) => {
    const row = document.createElement('tr');
    addCell(row, mark.fullName);
    addCell(row, mark.shirtNumber || '');
    const select = document.createElement('select');
    select.className = 'form-select form-select-sm';
    select.dataset.playerId = mark.playerId;
    select.disabled = !started;
    [['not marked', 'Not marked'], ['present', 'Present'], ['absent', 'Absent']].forEach((choice) => {
      const option = document.createElement('option');
      option.value = choice[0];
      option.textContent = choice[1];
      option.selected = choice[0] === mark.status;
      select.appendChild(option);
    });
    addCell(row, '').appendChild(select);
    body.appendChild(row);
  });
}

async function loadAttendance() {
  const data = await apiRequest('/events/' + encodeURIComponent(eventId) + '/attendance');
  if (data) {
    renderAttendance(data);
  }
}

async function loadResult(event) {
  if (event.type !== 'match') {
    return;
  }
  const started = new Date(event.startTime) <= new Date();
  document.getElementById('resultCard').classList.remove('d-none');
  document.getElementById('notPlayedText').classList.toggle('d-none', started);
  document.getElementById('opponentLabel').textContent = event.opponent + ' goals';
  document.querySelectorAll('#resultForm input, #resultForm textarea, #resultForm button').forEach((field) => {
    field.disabled = !started;
  });

  const data = await apiRequest('/results');
  const saved = data ? data.results.find((result) => result.eventId === event.id) : null;
  if (saved) {
    document.getElementById('egyptGoals').value = saved.egyptGoals;
    document.getElementById('opponentGoals').value = saved.opponentGoals;
    document.getElementById('summary').value = saved.summary || '';
  }
}

async function showEvent() {
  try {
    const user = await loadLayout();
    if (!user) {
      return;
    }
    const data = await apiRequest('/events/' + encodeURIComponent(eventId) + '/availability');
    if (!data) {
      return;
    }
    showEventInfo(data.event);
    renderAvailability(data);
    await loadAttendance();
    await loadResult(data.event);
    content.classList.remove('d-none');
  } catch (err) {
    showMessage(err.message, 'danger');
  }
}

document.getElementById('attendanceForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const records = [];
  document.querySelectorAll('#attendanceBody select').forEach((select) => {
    if (select.value !== 'not marked') {
      records.push({ playerId: Number(select.dataset.playerId), status: select.value });
    }
  });
  if (records.length === 0) {
    showMessage('Mark at least one player as present or absent.', 'danger');
    return;
  }

  try {
    const data = await apiRequest('/events/' + encodeURIComponent(eventId) + '/attendance', 'PUT', { records: records });
    if (data) {
      showMessage(data.message + '.', 'success');
    }
  } catch (err) {
    showMessage(err.message, 'danger');
  }
  await loadAttendance();
});

document.getElementById('resultForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.target;
  form.classList.add('was-validated');
  if (!form.checkValidity()) {
    return;
  }

  try {
    const data = await apiRequest('/events/' + encodeURIComponent(eventId) + '/result', 'PUT', {
      egyptGoals: Number(document.getElementById('egyptGoals').value),
      opponentGoals: Number(document.getElementById('opponentGoals').value),
      summary: document.getElementById('summary').value.trim(),
    });
    if (data) {
      showMessage(data.message + '.', 'success');
      form.classList.remove('was-validated');
    }
  } catch (err) {
    showMessage(err.message, 'danger');
  }
});

showEvent();
