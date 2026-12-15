const message = document.getElementById('message');
const content = document.getElementById('content');
const resultsList = document.getElementById('resultsList');

function showMessage(text, type) {
  message.textContent = text;
  message.className = 'alert alert-' + type;
}

function outcome(result) {
  if (result.egyptGoals > result.opponentGoals) {
    return { text: 'Win', className: 'text-bg-success' };
  }
  if (result.egyptGoals < result.opponentGoals) {
    return { text: 'Loss', className: 'text-bg-danger' };
  }
  return { text: 'Draw', className: 'text-bg-secondary' };
}

function addText(parent, tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  parent.appendChild(element);
  return element;
}

function renderResults(results) {
  resultsList.replaceChildren();
  document.getElementById('emptyText').classList.toggle('d-none', results.length > 0);
  const counts = { Win: 0, Draw: 0, Loss: 0 };

  results.forEach((result) => {
    const label = outcome(result);
    counts[label.text] += 1;

    const card = document.createElement('div');
    card.className = 'card shadow-sm mb-3';
    const body = document.createElement('div');
    body.className = 'card-body';
    card.appendChild(body);

    const top = addText(body, 'div', 'd-flex flex-wrap justify-content-between align-items-center gap-2', '');
    addText(top, 'h2', 'h5 mb-0', 'Egypt ' + result.egyptGoals + ' - ' + result.opponentGoals + ' ' + result.opponent);
    addText(top, 'span', 'badge ' + label.className, label.text);
    const when = new Date(result.startTime).toLocaleDateString([], { dateStyle: 'medium' });
    addText(body, 'p', 'text-secondary small mb-2', result.title + ', ' + result.location + ', ' + when);
    if (result.summary) {
      addText(body, 'p', 'mb-0', result.summary);
    }
    resultsList.appendChild(card);
  });

  document.getElementById('record').textContent = 'W' + counts.Win + ' D' + counts.Draw + ' L' + counts.Loss;
}

async function showResults() {
  try {
    const user = await loadLayout();
    if (!user) {
      return;
    }
    const data = await apiRequest('/results');
    if (!data) {
      return;
    }
    renderResults(data.results);
    content.classList.remove('d-none');
  } catch (err) {
    showMessage(err.message, 'danger');
  }
}

showResults();
