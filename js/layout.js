async function loadLayout() {
  const data = await apiRequest('/auth/me');
  if (!data) {
    return null;
  }

  sessionStorage.setItem('csrfToken', data.csrfToken);
  document.getElementById('userName').textContent = data.user.fullName;
  document.getElementById('userRole').textContent = data.user.role;
  document.getElementById('logoutButton').addEventListener('click', logout);
  return data.user;
}

async function logout() {
  try {
    const data = await apiRequest('/auth/logout', 'POST');
    if (data) {
      sessionStorage.removeItem('csrfToken');
      window.location.href = 'index.html';
    }
  } catch (err) {
    const box = document.getElementById('message');
    box.textContent = 'You could not be logged out. Try again.';
    box.className = 'alert alert-danger';
  }
}