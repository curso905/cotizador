import { authFetch, clearToken, requireLogin } from './auth.js';

const API = '';

function $(sel) {
  return document.querySelector(sel);
}

function fmtDate(d) {
  if (!d) return '-';
  return new Date(d).toLocaleString('es-MX');
}

function renderRows(users) {
  const body = $('#users-body');
  body.innerHTML = '';
  if (!users.length) {
    body.innerHTML = '<tr><td colspan="4">Sin usuarios registrados.</td></tr>';
    return;
  }
  for (const u of users) {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${u.email}</td><td>${u.quotesCount || 0}</td><td>${fmtDate(u.lastQuoteAt)}</td><td>${fmtDate(
      u.createdAt
    )}</td>`;
    body.appendChild(tr);
  }
}

async function loadUsers() {
  const err = $('#admin-err');
  err.classList.add('hidden');
  try {
    const res = await authFetch(API + '/api/secure/users');
    const data = await res.json();
    if (res.status === 401) {
      clearToken();
      location.href = '/login.html?next=' + encodeURIComponent('/admin.html');
      return;
    }
    if (!res.ok) throw new Error(data.error || 'Error');
    renderRows(data.users || []);
  } catch (e) {
    err.textContent = e.message || 'No se pudo cargar la lista.';
    err.classList.remove('hidden');
  }
}

$('#btn-logout').addEventListener('click', (e) => {
  e.preventDefault();
  clearToken();
  location.href = '/login.html';
});

if (requireLogin()) loadUsers();
