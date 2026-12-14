const message = document.getElementById('message');
const content = document.getElementById('content');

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
    content.classList.remove('d-none');
  } catch (err) {
    message.textContent = 'The dashboard could not be loaded. Try again.';
    message.className = 'alert alert-danger';
  }
}

showDashboard();