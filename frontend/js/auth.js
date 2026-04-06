const TOKEN_KEY = 'adminToken';

export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function setToken(t) {
  sessionStorage.setItem(TOKEN_KEY, t);
}

export function clearToken() {
  sessionStorage.removeItem(TOKEN_KEY);
}

export function authFetch(url, opts = {}) {
  const t = getToken();
  const headers = { ...(opts.headers || {}), ...(t ? { Authorization: 'Bearer ' + t } : {}) };
  return fetch(url, { ...opts, headers });
}

export function requireLogin() {
  if (!getToken()) {
    const next = encodeURIComponent(location.pathname + location.search);
    location.href = '/login.html?next=' + next;
    return false;
  }
  return true;
}
