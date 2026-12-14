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
    content.classList.remove('d-none');
  } catch (err) {
    showMessage(err.message, 'danger');
  }
}

showEvent();
