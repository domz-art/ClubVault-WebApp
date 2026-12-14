const form = document.getElementById('loginForm');
const message = document.getElementById('message');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const submitButton = document.getElementById('submitButton');

function showMessage(text, type) {
  message.textContent = text;
  message.className = 'alert alert-' + type;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  form.classList.add('was-validated');
  if (!form.checkValidity()) {
    return;
  }

  submitButton.disabled = true;
  try {
    const response = await fetch('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: emailInput.value.trim(),
        password: passwordInput.value,
      }),
    });
    const data = await response.json();

    if (response.ok) {
      sessionStorage.setItem('csrfToken', data.csrfToken);
      showMessage('Welcome, ' + data.user.fullName + '. You are logged in as ' + data.user.role + '.', 'success');
      form.reset();
      form.classList.remove('was-validated');
    } else {
      showMessage(data.message, 'danger');
    }
  } catch (err) {
    showMessage('The server could not be reached. Try again.', 'danger');
  }
  submitButton.disabled = false;
});