const message = document.getElementById('message');
const content = document.getElementById('content');
const usersBody = document.getElementById('usersBody');
const logsBody = document.getElementById('logsBody');
const createForm = document.getElementById('createForm');
const fullNameInput = document.getElementById('fullName');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const roleInput = document.getElementById('role');
const createButton = document.getElementById('createButton');
const ROLE_NAMES = { player: 'Player', coach: 'Coach', admin: 'Admin' };
let myId = null;

function showMessage(text, type) {
  message.textContent = text;
  message.className = 'alert alert-' + type;
}

function isStrongPassword(value) {
  return (
    value.length >= 8 &&
    /[A-Z]/.test(value) &&
    /[a-z]/.test(value) &&
    /[0-9]/.test(value) &&
    /[^A-Za-z0-9]/.test(value)
  );
}

function addCell(row, text) {
  const cell = document.createElement('td');
  cell.textContent = text;
  row.appendChild(cell);
  return cell;
}

function renderUsers(users) {
  usersBody.replaceChildren();
  users.forEach((user) => {
    const row = document.createElement('tr');
    addCell(row, user.fullName);
    addCell(row, user.email);

    const select = document.createElement('select');
    select.className = 'form-select form-select-sm';
    Object.keys(ROLE_NAMES).forEach((role) => {
      const option = document.createElement('option');
      option.value = role;
      option.textContent = ROLE_NAMES[role];
      option.selected = role === user.role;
      select.appendChild(option);
    });
    select.disabled = user.id === myId;
    select.addEventListener('change', () => changeRole(user.id, select.value));
    addCell(row, '').appendChild(select);

    addCell(row, user.isActive ? 'Active' : 'Deactivated');

    const button = document.createElement('button');
    button.type = 'button';
    button.className = user.isActive ? 'btn btn-outline-danger btn-sm' : 'btn btn-outline-success btn-sm';
    button.textContent = user.isActive ? 'Deactivate' : 'Reactivate';
    button.disabled = user.id === myId;
    button.addEventListener('click', () => changeStatus(user.id, !user.isActive));
    addCell(row, '').appendChild(button);

    usersBody.appendChild(row);
  });
}

function renderLogs(logs) {
  logsBody.replaceChildren();
  logs.forEach((log) => {
    const row = document.createElement('tr');
    addCell(row, new Date(log.createdAt).toLocaleString());
    addCell(row, log.email);
    addCell(row, log.action);
    const result = addCell(row, log.success ? 'Success' : 'Failed');
    result.className = log.success ? 'text-success' : 'text-danger';
    addCell(row, log.detail || '');
    addCell(row, log.ipAddress);
    logsBody.appendChild(row);
  });
}

async function loadUsers() {
  const data = await apiRequest('/users');
  if (data) {
    renderUsers(data.users);
  }
}

async function loadLogs() {
  const data = await apiRequest('/logs');
  if (data) {
    renderLogs(data.logs);
  }
}

async function changeRole(id, role) {
  try {
    const data = await apiRequest('/users/' + id + '/role', 'PUT', { role: role });
    if (data) {
      showMessage(data.message + ' for ' + data.user.fullName + '.', 'success');
    }
  } catch (err) {
    showMessage(err.message, 'danger');
  }
  await loadUsers();
}

async function changeStatus(id, isActive) {
  try {
    const data = await apiRequest('/users/' + id + '/status', 'PUT', { isActive: isActive });
    if (data) {
      showMessage(data.message + ' for ' + data.user.fullName + '.', 'success');
    }
  } catch (err) {
    showMessage(err.message, 'danger');
  }
  await loadUsers();
}

async function showAdmin() {
  try {
    const user = await loadLayout();
    if (!user) {
      return;
    }
    myId = user.id;
    await loadUsers();
    await loadLogs();
    content.classList.remove('d-none');
  } catch (err) {
    showMessage(err.message, 'danger');
  }
}

passwordInput.addEventListener('input', () => {
  passwordInput.setCustomValidity(isStrongPassword(passwordInput.value) ? '' : 'weak');
});

createForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  passwordInput.setCustomValidity(isStrongPassword(passwordInput.value) ? '' : 'weak');
  createForm.classList.add('was-validated');
  if (!createForm.checkValidity()) {
    return;
  }

  createButton.disabled = true;
  try {
    const data = await apiRequest('/users', 'POST', {
      fullName: fullNameInput.value.trim(),
      email: emailInput.value.trim(),
      password: passwordInput.value,
      role: roleInput.value,
    });
    if (data) {
      showMessage('Account created for ' + data.user.email + '.', 'success');
      createForm.reset();
      createForm.classList.remove('was-validated');
      await loadUsers();
      await loadLogs();
    }
  } catch (err) {
    showMessage(err.message, 'danger');
  }
  createButton.disabled = false;
});

document.getElementById('refreshButton').addEventListener('click', async () => {
  try {
    await loadLogs();
  } catch (err) {
    showMessage(err.message, 'danger');
  }
});

showAdmin();
