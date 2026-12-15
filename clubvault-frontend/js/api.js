async function apiRequest(url, method = 'GET', body = null) {
  const options = {
    method: method,
    headers: { 'X-CSRF-Token': sessionStorage.getItem('csrfToken') || '' },
  };
  if (body) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  const response = await fetch('/api/v1' + url, options);
  if (response.status === 401) {
    sessionStorage.removeItem('csrfToken');
    window.location.href = 'index.html';
    return null;
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message);
  }
  return data;
}