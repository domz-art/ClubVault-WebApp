const message = document.getElementById('message');
const content = document.getElementById('content');
const detailsForm = document.getElementById('detailsForm');
const passwordForm = document.getElementById('passwordForm');
const fullNameInput = document.getElementById('fullName');
const phoneInput = document.getElementById('phone');
const dateOfBirthInput = document.getElementById('dateOfBirth');
const currentClubInput = document.getElementById('currentClub');
const currentPasswordInput = document.getElementById('currentPassword');
const newPasswordInput = document.getElementById('newPassword');
const confirmPasswordInput = document.getElementById('confirmPassword');
const saveButton = document.getElementById('saveButton');
const passwordButton = document.getElementById('passwordButton');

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
  newPasswordInput.setCustomValidity(isStrongPassword(newPasswordInput.value) ? '' : 'weak');
  confirmPasswordInput.setCustomValidity(confirmPasswordInput.value === newPasswordInput.value ? '' : 'different');
}

function fillProfile(user) {
  fullNameInput.value = user.fullName;
  document.getElementById('email').value = user.email;
  phoneInput.value = user.phone || '';
  dateOfBirthInput.value = user.dateOfBirth || '';
  currentClubInput.value = user.currentClub || '';
  document.getElementById('detailPosition').textContent = user.position || 'Not set';
  document.getElementById('detailShirt').textContent = user.shirtNumber || 'Not set';
  document.getElementById('detailInjury').textContent = user.injuryStatus || 'Not set';
  document.getElementById('detailCalledUp').textContent = user.calledUp ? 'Yes' : 'Not yet';
  document.getElementById('userName').textContent = user.fullName;
}

async function showProfile() {
  try {
    const user = await loadLayout();
    if (!user) {
      return;
    }
    const data = await apiRequest('/profile');
    if (!data) {
      return;
    }
    fillProfile(data.user);
    content.classList.remove('d-none');
  } catch (err) {
    showMessage('The profile could not be loaded. Try again.', 'danger');
  }
}

detailsForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  detailsForm.classList.add('was-validated');
  if (!detailsForm.checkValidity()) {
    return;
  }

  saveButton.disabled = true;
  try {
    const data = await apiRequest('/profile', 'PUT', {
      fullName: fullNameInput.value.trim(),
      phone: phoneInput.value.trim(),
      dateOfBirth: dateOfBirthInput.value,
      currentClub: currentClubInput.value.trim(),
    });
    if (data) {
      fillProfile(data.user);
      showMessage(data.message + '.', 'success');
      detailsForm.classList.remove('was-validated');
    }
  } catch (err) {
    showMessage(err.message, 'danger');
  }
  saveButton.disabled = false;
});

newPasswordInput.addEventListener('input', checkPasswords);
confirmPasswordInput.addEventListener('input', checkPasswords);

passwordForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  checkPasswords();
  passwordForm.classList.add('was-validated');
  if (!passwordForm.checkValidity()) {
    return;
  }

  passwordButton.disabled = true;
  try {
    const data = await apiRequest('/profile/password', 'PUT', {
      currentPassword: currentPasswordInput.value,
      newPassword: newPasswordInput.value,
    });
    if (data) {
      sessionStorage.removeItem('csrfToken');
      showMessage(data.message + '.', 'success');
      passwordForm.reset();
      passwordForm.classList.remove('was-validated');
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 2000);
      return;
    }
  } catch (err) {
    showMessage(err.message, 'danger');
  }
  passwordButton.disabled = false;
});

showProfile();
