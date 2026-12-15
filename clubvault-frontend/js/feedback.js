const message = document.getElementById('message');
const content = document.getElementById('content');
const feedbackForm = document.getElementById('feedbackForm');
const playerInput = document.getElementById('player');
const bodyInput = document.getElementById('body');
const sendButton = document.getElementById('sendButton');

function showMessage(text, type) {
  message.textContent = text;
  message.className = 'alert alert-' + type;
}

function addText(parent, tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  parent.appendChild(element);
  return element;
}

async function loadPlayers() {
  const data = await apiRequest('/players');
  if (!data) {
    return;
  }
  data.players.forEach((player) => {
    const option = document.createElement('option');
    option.value = player.id;
    option.textContent = player.fullName;
    playerInput.appendChild(option);
  });
}

async function loadMyFeedback() {
  const data = await apiRequest('/feedback');
  if (!data) {
    return;
  }
  const list = document.getElementById('feedbackList');
  document.getElementById('emptyText').classList.toggle('d-none', data.feedback.length > 0);
  data.feedback.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'card shadow-sm mb-3';
    const body = document.createElement('div');
    body.className = 'card-body';
    card.appendChild(body);
    const when = new Date(item.createdAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
    addText(body, 'p', 'text-secondary small', 'From ' + item.authorName + ', ' + when);
    addText(body, 'p', 'note-body mb-0', item.body);
    list.appendChild(card);
  });
}

async function showFeedback() {
  try {
    const user = await loadLayout();
    if (!user) {
      return;
    }
    if (user.role === 'player') {
      document.getElementById('myFeedback').classList.remove('d-none');
      await loadMyFeedback();
    } else {
      document.getElementById('sendCard').classList.remove('d-none');
      await loadPlayers();
    }
    content.classList.remove('d-none');
  } catch (err) {
    showMessage(err.message, 'danger');
  }
}

feedbackForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  feedbackForm.classList.add('was-validated');
  if (!feedbackForm.checkValidity()) {
    return;
  }

  sendButton.disabled = true;
  try {
    const data = await apiRequest('/feedback', 'POST', {
      playerId: Number(playerInput.value),
      body: bodyInput.value.trim(),
    });
    if (data) {
      const name = playerInput.options[playerInput.selectedIndex].textContent;
      showMessage(data.message + ' to ' + name + '.', 'success');
      feedbackForm.reset();
      feedbackForm.classList.remove('was-validated');
    }
  } catch (err) {
    showMessage(err.message, 'danger');
  }
  sendButton.disabled = false;
});

showFeedback();
