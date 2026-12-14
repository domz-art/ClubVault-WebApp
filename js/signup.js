const form = document.getElementById('signupForm');
const message = document.getElementById('message');
const fullNameInput = document.getElementById('fullName');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const confirmInput = document.getElementById('confirmPassword');
const submitButton = document.getElementById('submitButton');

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

function checkPasswords() {
  passwordInput.setCustomValidity(isStrongPassword(passwordInput.value) ? '' : 'weak');
  confirmInput.setCustomValidity(confirmInput.value === passwordInput.value ? '' : 'different');
}

passwordInput.addEventListener('input', checkPasswords);
confirmInput.addEventListener('input', checkPasswords);

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  checkPasswords();
  form.classList.add('was-validated');
  if (!form.checkValidity()) {
    return;
  }

  submitButton.disabled = true;
  try {
    const response = await fetch('/api/v1/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: fullNameInput.value.trim(),
        email: emailInput.value.trim(),
        password: passwordInput.value,
      }),
    });
    const data = await response.json();

    if (response.ok) {
      showMessage('Account created for ' + data.user.email + '.', 'success');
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