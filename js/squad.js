const message = document.getElementById('message');
const content = document.getElementById('content');
const playersBody = document.getElementById('playersBody');
const positionFilter = document.getElementById('positionFilter');
const POSITIONS = ['Goalkeeper', 'Defender', 'Midfielder', 'Forward'];
const INJURY_STATUSES = ['fit', 'doubtful', 'injured'];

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

function makeSelect(values, selected, firstText) {
  const select = document.createElement('select');
  select.className = 'form-select form-select-sm text-capitalize';
  if (firstText) {
    const first = document.createElement('option');
    first.value = '';
    first.textContent = firstText;
    select.appendChild(first);
  }
  values.forEach((value) => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = value;
    option.selected = value === selected;
    select.appendChild(option);
  });
  return select;
}

function renderPlayers(players, summary) {
  playersBody.replaceChildren();
  document.getElementById('emptyText').classList.toggle('d-none', players.length > 0);
  const calledUp = players.filter((player) => player.calledUp).length;
  document.getElementById('calledUpCount').textContent = calledUp + ' called up';

  players.forEach((player) => {
    const row = document.createElement('tr');
    addCell(row, player.fullName);
    addCell(row, player.currentClub || '');

    const position = makeSelect(POSITIONS, player.position, 'Choose');
    addCell(row, '').appendChild(position);

    const shirt = document.createElement('input');
    shirt.type = 'number';
    shirt.min = '1';
    shirt.max = '99';
    shirt.className = 'form-control form-control-sm shirt-input';
    shirt.value = player.shirtNumber || '';
    addCell(row, '').appendChild(shirt);

    const save = document.createElement('button');
    save.type = 'button';
    save.className = 'btn btn-outline-secondary btn-sm';
    save.textContent = 'Save';
    save.addEventListener('click', () => saveDetails(player.id, position.value, Number(shirt.value)));
    addCell(row, '').appendChild(save);

    const injury = makeSelect(INJURY_STATUSES, player.injuryStatus, null);
    injury.addEventListener('change', () => saveInjury(player.id, injury.value));
    addCell(row, '').appendChild(injury);

    const record = summary.find((item) => item.playerId === player.id);
    addCell(row, record && record.total > 0 ? record.attended + ' of ' + record.total : 'None yet');

    const squad = document.createElement('button');
    squad.type = 'button';
    squad.className = player.calledUp ? 'btn btn-outline-danger btn-sm' : 'btn btn-danger btn-sm';
    squad.textContent = player.calledUp ? 'Drop' : 'Call up';
    squad.addEventListener('click', () => changeSquad(player.id, player.calledUp ? 'drop' : 'call-up'));
    addCell(row, '').appendChild(squad);

    playersBody.appendChild(row);
  });
}

async function loadPlayers() {
  let url = '/players';
  if (positionFilter.value) {
    url = url + '?position=' + encodeURIComponent(positionFilter.value);
  }
  const data = await apiRequest(url);
  const attendance = await apiRequest('/attendance/summary');
  if (data && attendance) {
    renderPlayers(data.players, attendance.summary);
  }
}

async function update(url, body) {
  try {
    const data = await apiRequest(url, 'PUT', body);
    if (data) {
      showMessage(data.message + ': ' + data.player.fullName + '.', 'success');
    }
  } catch (err) {
    showMessage(err.message, 'danger');
  }
  await loadPlayers();
}

function saveDetails(id, position, shirtNumber) {
  if (!position || !Number.isInteger(shirtNumber) || shirtNumber < 1 || shirtNumber > 99) {
    showMessage('Choose a position and a shirt number from 1 to 99.', 'danger');
    return;
  }
  update('/players/' + id, { position: position, shirtNumber: shirtNumber });
}

function saveInjury(id, injuryStatus) {
  update('/players/' + id + '/injury-status', { injuryStatus: injuryStatus });
}

function changeSquad(id, action) {
  update('/players/' + id + '/' + action, null);
}

async function showSquad() {
  try {
    const user = await loadLayout();
    if (!user) {
      return;
    }
    await loadPlayers();
    content.classList.remove('d-none');
  } catch (err) {
    showMessage(err.message, 'danger');
  }
}

positionFilter.addEventListener('change', async () => {
  try {
    await loadPlayers();
  } catch (err) {
    showMessage(err.message, 'danger');
  }
});

showSquad();
