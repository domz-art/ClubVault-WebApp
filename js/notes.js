const message = document.getElementById('message');
const content = document.getElementById('content');
const notesList = document.getElementById('notesList');
const noteForm = document.getElementById('noteForm');
const titleInput = document.getElementById('title');
const bodyInput = document.getElementById('body');
const postButton = document.getElementById('postButton');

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

function renderNotes(notes) {
  notesList.replaceChildren();
  document.getElementById('emptyText').classList.toggle('d-none', notes.length > 0);
  notes.forEach((note) => {
    const card = document.createElement('div');
    card.className = 'card shadow-sm mb-3';
    const body = document.createElement('div');
    body.className = 'card-body';
    card.appendChild(body);
    addText(body, 'h2', 'h5 card-title', note.title);
    const when = new Date(note.createdAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
    addText(body, 'p', 'text-secondary small', note.authorName + ', ' + when);
    addText(body, 'p', 'note-body mb-0', note.body);
    notesList.appendChild(card);
  });
}

async function loadNotes() {
  const data = await apiRequest('/notes');
  if (data) {
    renderNotes(data.notes);
  }
}

async function showNotes() {
  try {
    const user = await loadLayout();
    if (!user) {
      return;
    }
    document.getElementById('noteCard').classList.toggle('d-none', user.role === 'player');
    await loadNotes();
    content.classList.remove('d-none');
  } catch (err) {
    showMessage(err.message, 'danger');
  }
}

noteForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  noteForm.classList.add('was-validated');
  if (!noteForm.checkValidity()) {
    return;
  }

  postButton.disabled = true;
  try {
    const data = await apiRequest('/notes', 'POST', {
      title: titleInput.value.trim(),
      body: bodyInput.value.trim(),
    });
    if (data) {
      showMessage(data.message + '.', 'success');
      noteForm.reset();
      noteForm.classList.remove('was-validated');
      await loadNotes();
    }
  } catch (err) {
    showMessage(err.message, 'danger');
  }
  postButton.disabled = false;
});

showNotes();
