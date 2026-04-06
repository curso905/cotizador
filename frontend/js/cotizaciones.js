import { authFetch, clearToken, requireLogin } from './auth.js';

const API = '';

function $(sel) {
  return document.querySelector(sel);
}

function fmtDate(d) {
  if (!d) return '-';
  return new Date(d).toLocaleString('es-MX');
}

function toInputDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const statuses = [
  { v: 'nuevo', l: 'Nuevo' },
  { v: 'contactado', l: 'Contactado' },
  { v: 'propuesta', l: 'Propuesta' },
  { v: 'ganado', l: 'Ganado' },
  { v: 'perdido', l: 'Perdido' },
];

function render(quotes) {
  const body = $('#quotes-body');
  body.innerHTML = '';
  if (!quotes.length) {
    body.innerHTML = '<tr><td colspan="8">Sin cotizaciones.</td></tr>';
    return;
  }
  for (const q of quotes) {
    const tr = document.createElement('tr');
    const id = String(q._id);
    tr.dataset.id = id;
    const st = q.status || 'nuevo';
    const sel = statuses
      .map((s) => `<option value="${s.v}" ${st === s.v ? 'selected' : ''}>${s.l}</option>`)
      .join('');
    tr.innerHTML = `
      <td>${fmtDate(q.createdAt)}</td>
      <td>${q.contactEmail || '—'}</td>
      <td>${q.projectType}</td>
      <td>$${Number(q.estimatedTotal).toLocaleString('es-MX')}</td>
      <td><select class="q-status" data-id="${id}">${sel}</select></td>
      <td><input class="q-next" data-id="${id}" type="datetime-local" value="${toInputDate(q.nextFollowUpAt)}" /></td>
      <td><input class="q-notes" data-id="${id}" type="text" value="${escapeAttr(q.followUpNotes || '')}" placeholder="Notas" /></td>
      <td><button type="button" class="btn btn-primary btn-sm q-save" data-id="${id}">Guardar</button></td>`;
    body.appendChild(tr);
  }

  body.querySelectorAll('.q-save').forEach((btn) => {
    btn.addEventListener('click', () => saveRow(btn.dataset.id));
  });
}

function escapeAttr(s) {
  return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

async function saveRow(id) {
  const err = $('#quotes-err');
  err.classList.add('hidden');
  const status = document.querySelector(`select.q-status[data-id="${id}"]`)?.value;
  const followUpNotes = document.querySelector(`input.q-notes[data-id="${id}"]`)?.value ?? '';
  const nextRaw = document.querySelector(`input.q-next[data-id="${id}"]`)?.value;
  const nextFollowUpAt = nextRaw ? new Date(nextRaw).toISOString() : null;
  const res = await authFetch(API + '/api/secure/quotes/' + id, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status, followUpNotes, nextFollowUpAt }),
  });
  const data = await res.json();
  if (!res.ok) {
    err.textContent = data.error || 'No se pudo guardar';
    err.classList.remove('hidden');
    return;
  }
  err.textContent = 'Cambios guardados.';
  err.style.color = '#15803d';
  err.classList.remove('hidden');
}

async function load() {
  const err = $('#quotes-err');
  err.classList.add('hidden');
  const res = await authFetch(API + '/api/secure/quotes');
  const data = await res.json();
  if (res.status === 401) {
    clearToken();
    location.href = '/login.html?next=' + encodeURIComponent('/cotizaciones.html');
    return;
  }
  if (!res.ok) {
    err.textContent = data.error || 'Error al cargar';
    err.style.color = '#b91c1c';
    err.classList.remove('hidden');
    return;
  }
  render(data.quotes || []);
}

$('#btn-logout').addEventListener('click', (e) => {
  e.preventDefault();
  clearToken();
  location.href = '/login.html';
});

if (requireLogin()) load();
