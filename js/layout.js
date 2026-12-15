const NAV_LINKS = [
  { href: 'dashboard.html', text: 'Dashboard', roles: ['admin', 'coach', 'player'] },
  { href: 'profile.html', text: 'Profile', roles: ['admin', 'coach', 'player'] },
  { href: 'events.html', text: 'Events', roles: ['admin', 'coach', 'player'] },
  { href: 'results.html', text: 'Results', roles: ['admin', 'coach', 'player'] },
  { href: 'notes.html', text: 'Notes', roles: ['admin', 'coach', 'player'] },
  { href: 'feedback.html', text: 'Feedback', roles: ['admin', 'coach', 'player'] },
  { href: 'squad.html', text: 'Squad', roles: ['admin', 'coach'] },
  { href: 'admin.html', text: 'Admin', roles: ['admin'] },
];

function buildNav(role) {
  const nav = document.getElementById('navLinks');
  NAV_LINKS.forEach((item) => {
    if (!item.roles.includes(role)) {
      return;
    }
    const link = document.createElement('a');
    link.href = item.href;
    link.textContent = item.text;
    link.className = 'nav-link text-white-50';
    if (window.location.pathname.endsWith('/' + item.href)) {
      link.className = 'nav-link text-white';
      link.setAttribute('aria-current', 'page');
    }
    nav.appendChild(link);
  });
}

async function loadLayout() {
  const data = await apiRequest('/auth/me');
  if (!data) {
    return null;
  }

  sessionStorage.setItem('csrfToken', data.csrfToken);
  document.getElementById('userName').textContent = data.user.fullName;
  document.getElementById('userRole').textContent = data.user.role;
  document.getElementById('logoutButton').addEventListener('click', logout);
  buildNav(data.user.role);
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
