const message = document.getElementById('message');
const content = document.getElementById('content');
const eventsBody = document.getElementById('eventsBody');
const eventForm = document.getElementById('eventForm');
const typeInput = document.getElementById('type');
const titleInput = document.getElementById('title');
const startInput = document.getElementById('startTime');
const endInput = document.getElementById('endTime');
const locationInput = document.getElementById('location');
const opponentInput = document.getElementById('opponent');
const saveButton = document.getElementById('saveButton');
const cancelButton = document.getElementById('cancelButton');
const answerCard = document.getElementById('answerCard');
const answerForm = document.getElementById('answerForm');
const reasonInput = document.getElementById('reason');
let isStaff = false;
let canAnswer = false;
let editingId = null;
let answeringId = null;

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

function addButton(cell, text, className, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn btn-sm me-1 ' + className;
  button.textContent = text;
  button.addEventListener('click', () => onClick(button));
  cell.appendChild(button);
  return button;
}

function toInputValue(isoTime) {
  const date = new Date(isoTime);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

function showOpponent() {
  opponentInput.disabled = typeInput.value !== 'match';
  if (opponentInput.disabled) {
    opponentInput.value = '';
  }
}

function resetForm() {
  editingId = null;
  eventForm.reset();
  eventForm.classList.remove('was-validated');
  document.getElementById('formTitle').textContent = 'Add an event';
  cancelButton.classList.add('d-none');
  showOpponent();
}

function startEdit(event) {
  editingId = event.id;
  typeInput.value = event.type;
  titleInput.value = event.title;
  startInput.value = toInputValue(event.startTime);
  endInput.value = toInputValue(event.endTime);
  locationInput.value = event.location;
  showOpponent();
  opponentInput.value = event.opponent || '';
  document.getElementById('formTitle').textContent = 'Edit: ' + event.title;
  cancelButton.classList.remove('d-none');
  window.scrollTo(0, 0);
}

function answerText(answer) {
  if (!answer) {
    return 'No answer yet';
  }
  if (answer.status === 'available') {
    return 'Available';
  }
  return 'Unavailable: ' + answer.reason;
}

function checkReason() {
  const unavailable = document.getElementById('statusUnavailable').checked;
  const reason = reasonInput.value.trim();
  reasonInput.setCustomValidity(unavailable && (reason.length < 3 || reason.length > 200) ? 'reason' : '');
}

function startAnswer(event) {
  answeringId = event.id;
  answerForm.reset();
  answerForm.classList.remove('was-validated');
  if (event.myAvailability) {
    document.getElementById(event.myAvailability.status === 'available' ? 'statusAvailable' : 'statusUnavailable').checked = true;
    reasonInput.value = event.myAvailability.reason || '';
  }
  document.getElementById('answerTitle').textContent = 'Your availability: ' + event.title;
  answerCard.classList.remove('d-none');
  window.scrollTo(0, 0);
}

async function deleteEvent(event, button) {
  if (button.textContent !== 'Confirm delete') {
    button.textContent = 'Confirm delete';
    return;
  }
  try {
    const data = await apiRequest('/events/' + event.id, 'DELETE');
    if (data) {
      showMessage(data.message + ': ' + event.title + '.', 'success');
    }
  } catch (err) {
    showMessage(err.message, 'danger');
  }
  await loadEvents();
}

function renderEvents(events) {
  eventsBody.replaceChildren();
  document.getElementById('emptyText').classList.toggle('d-none', events.length > 0);
  events.forEach((event) => {
    const row = document.createElement('tr');
    addCell(row, new Date(event.startTime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }));
    addCell(row, event.type === 'match' ? 'Match' : 'Camp');
    addCell(row, event.title);
    addCell(row, event.location);
    addCell(row, event.opponent || '');
    if (!isStaff) {
      addCell(row, answerText(event.myAvailability));
    }
    const actions = addCell(row, '');
    actions.className = 'text-nowrap';
    if (isStaff) {
      const details = document.createElement('a');
      details.className = 'btn btn-sm btn-outline-dark me-1';
      details.href = 'event.html?id=' + event.id;
      details.textContent = 'Details';
      actions.appendChild(details);
      addButton(actions, 'Edit', 'btn-outline-secondary', () => startEdit(event));
      addButton(actions, 'Delete', 'btn-outline-danger', (button) => deleteEvent(event, button));
    } else if (canAnswer && new Date(event.startTime) > new Date()) {
      addButton(actions, 'Answer', 'btn-outline-danger', () => startAnswer(event));
    }
    eventsBody.appendChild(row);
  });
}

async function loadEvents() {
  const data = await apiRequest('/events');
  if (data) {
    renderEvents(data.events);
  }
}

async function showEvents() {
  try {
    const user = await loadLayout();
    if (!user) {
      return;
    }
    isStaff = user.role === 'coach' || user.role === 'admin';
    canAnswer = user.role === 'player' && user.calledUp;
    document.getElementById('eventCard').classList.toggle('d-none', !isStaff);
    document.getElementById('answerHeading').classList.toggle('d-none', isStaff);
    await loadEvents();
    content.classList.remove('d-none');
  } catch (err) {
    showMessage(err.message, 'danger');
  }
}

typeInput.addEventListener('change', showOpponent);
reasonInput.addEventListener('input', checkReason);
document.getElementById('statusAvailable').addEventListener('change', checkReason);
document.getElementById('statusUnavailable').addEventListener('change', checkReason);

document.getElementById('answerCancel').addEventListener('click', () => {
  answerCard.classList.add('d-none');
});

answerForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  checkReason();
  answerForm.classList.add('was-validated');
  if (!answerForm.checkValidity()) {
    return;
  }

  const status = document.getElementById('statusAvailable').checked ? 'available' : 'unavailable';
  try {
    const data = await apiRequest('/events/' + answeringId + '/availability', 'PUT', {
      status: status,
      reason: status === 'unavailable' ? reasonInput.value.trim() : '',
    });
    if (data) {
      showMessage(data.message + '.', 'success');
      answerCard.classList.add('d-none');
    }
  } catch (err) {
    showMessage(err.message, 'danger');
  }
  await loadEvents();
});
cancelButton.addEventListener('click', resetForm);

eventForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  eventForm.classList.add('was-validated');
  if (!eventForm.checkValidity()) {
    return;
  }

  const body = {
    type: typeInput.value,
    title: titleInput.value.trim(),
    startTime: new Date(startInput.value).toISOString(),
    endTime: new Date(endInput.value).toISOString(),
    location: locationInput.value.trim(),
    opponent: opponentInput.value.trim(),
  };

  saveButton.disabled = true;
  try {
    const data = editingId
      ? await apiRequest('/events/' + editingId, 'PUT', body)
      : await apiRequest('/events', 'POST', body);
    if (data) {
      showMessage(data.message + ': ' + data.event.title + '.', 'success');
      resetForm();
    }
  } catch (err) {
    showMessage(err.message, 'danger');
  }
  saveButton.disabled = false;
  await loadEvents();
});

showEvents();
