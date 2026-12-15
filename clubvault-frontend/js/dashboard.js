const message = document.getElementById('message');
const content = document.getElementById('content');

function formatTime(isoTime) {
  return new Date(isoTime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

function showSummary(summary) {
  if (summary.lastVisit) {
    document.getElementById('lastVisit').textContent = 'Your last visit: ' + formatTime(summary.lastVisit);
  } else {
    document.getElementById('lastVisit').textContent = 'This is your first visit on this browser.';
  }

  const next = summary.nextEvent;
  if (next) {
    document.getElementById('nextTitle').textContent = next.title;
    document.getElementById('nextInfo').textContent = formatTime(next.startTime) + ', ' + next.location;
  } else {
    document.getElementById('nextTitle').textContent = 'Nothing planned';
  }
  document.getElementById('availableCount').textContent = next ? summary.availableCount + ' of ' + summary.squadCount : '-';
  document.getElementById('squadCount').textContent = summary.squadCount;
}

async function showMyAttendance() {
  const data = await apiRequest('/attendance/me');
  if (!data) {
    return;
  }
  const text = data.summary.total > 0 ? data.summary.attended + ' of ' + data.summary.total : 'None yet';
  document.getElementById('myAttendance').textContent = text;
  document.getElementById('attendanceTile').classList.remove('d-none');
}

async function showDashboard() {
  try {
    const user = await loadLayout();
    if (!user) {
      return;
    }
    document.getElementById('welcomeName').textContent = user.fullName;
    document.getElementById('detailEmail').textContent = user.email;
    document.getElementById('detailRole').textContent = user.role;
    document.getElementById('detailCalledUp').textContent = user.calledUp ? 'Yes' : 'Not yet';

    const summary = await apiRequest('/dashboard');
    if (!summary) {
      return;
    }
    showSummary(summary);
    if (user.role === 'player') {
      await showMyAttendance();
    }
    content.classList.remove('d-none');
  } catch (err) {
    message.textContent = 'The dashboard could not be loaded. Try again.';
    message.className = 'alert alert-danger';
  }
}

showDashboard();
