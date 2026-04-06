import { setToken } from './auth.js';

const API = '';

function $(sel) {
  return document.querySelector(sel);
}

const params = new URLSearchParams(location.search);
const nextUrl = params.get('next') || '/cotizaciones.html';

$('#login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const err = $('#login-err');
  err.classList.add('hidden');
  const email = ($('#email').value || '').trim();
  const password = ($('#password').value || '').trim();
  try {
    const res = await fetch(API + '/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error al iniciar sesión');
    setToken(data.token);
    location.href = nextUrl.startsWith('/') ? nextUrl : '/cotizaciones.html';
  } catch (ex) {
    err.textContent = ex.message || 'Error';
    err.classList.remove('hidden');
  }
});
