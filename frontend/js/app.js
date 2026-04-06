const API = '';

const projects = [
  { id: 'web', title: 'Sitio Web', price: 'Desde $15,000 MXN', icon: 'globe' },
  { id: 'mobile', title: 'App Móvil', price: 'Desde $25,000 MXN', icon: 'phone' },
  { id: 'ecommerce', title: 'E-Commerce', price: 'Desde $30,000 MXN', icon: 'cart' },
  { id: 'custom', title: 'Sistema a Medida', price: 'Desde $40,000 MXN', icon: 'db' },
  { id: 'dashboard', title: 'Dashboard / Panel', price: 'Desde $20,000 MXN', icon: 'grid' },
  { id: 'ai', title: 'Chatbot / IA', price: 'Desde $18,000 MXN', icon: 'bot' },
];

const icons = {
  globe: '<svg class="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
  phone: '<svg class="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/></svg>',
  cart: '<svg class="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>',
  db: '<svg class="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>',
  grid: '<svg class="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>',
  bot: '<svg class="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="8" width="16" height="12" rx="2"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/><circle cx="9" cy="14" r="1" fill="currentColor"/><circle cx="15" cy="14" r="1" fill="currentColor"/></svg>',
};

const features = [
  { id: 'auth', label: 'Usuarios / login' },
  { id: 'payments', label: 'Pagos en línea' },
  { id: 'admin', label: 'Panel administrador' },
  { id: 'api', label: 'API / integraciones' },
  { id: 'analytics', label: 'Métricas y reportes' },
];

const delivery = [
  { weeks: 2, label: 'Urgente (~2 semanas)' },
  { weeks: 4, label: 'Normal (~4 semanas)' },
  { weeks: 8, label: 'Flexible (~8 semanas)' },
];

const steps = [
  { id: 1, label: 'Tipo de proyecto' },
  { id: 2, label: 'Funcionalidades' },
  { id: 3, label: 'Tiempo de entrega' },
  { id: 4, label: 'Cotización' },
];

const state = {
  step: 1,
  projectType: null,
  featureIds: new Set(),
  deliveryWeeks: 4,
  lastQuote: null,
  savedQuoteId: null,
};

const words = ['proyecto', 'sitio web', 'app', 'sistema', 'solución'];

function $(sel) {
  return document.querySelector(sel);
}

function renderStepper() {
  const el = $('#stepper');
  el.innerHTML = steps
    .map((s) => {
      let cls = 'step';
      if (s.id === state.step) cls += ' active';
      else if (s.id < state.step) cls += ' done';
      return `<div class="${cls}"><div class="step-num">${s.id}</div><div class="step-label">${s.label}</div></div>`;
    })
    .join('');
}

function showStep(n) {
  for (let i = 1; i <= 4; i++) {
    $('#step-' + i).classList.toggle('hidden', i !== n);
  }
  state.step = n;
  renderStepper();
  $('#btn-prev').disabled = n === 1;
  $('#btn-next').disabled = n === 4;
  $('#btn-next').textContent = 'Siguiente >';
  if (n === 4) {
    refreshQuotePreview();
    saveQuote(false);
  }
}

function refreshQuotePreview() {
  $('#quote-amount').textContent = '…';
  const q = new URLSearchParams({
    projectType: state.projectType,
    features: [...state.featureIds].join(','),
    deliveryWeeks: String(state.deliveryWeeks),
  });
  fetch(API + '/api/estimate?' + q.toString())
    .then((r) => r.json())
    .then((data) => {
      if (data.estimatedTotal != null) {
        state.lastQuote = data;
        $('#quote-amount').textContent =
          '$' + Number(data.estimatedTotal).toLocaleString('es-MX') + ' MXN';
      } else {
        $('#quote-amount').textContent = 'Error';
      }
    })
    .catch(() => {
      $('#quote-amount').textContent = 'Sin conexión';
    });
}

function initProjectGrid() {
  const grid = $('#project-grid');
  grid.innerHTML = projects
    .map(
      (p) => `
    <div class="card" data-id="${p.id}" role="button" tabindex="0">
      ${icons[p.icon]}
      <h3>${p.title}</h3>
      <div class="price">${p.price}</div>
    </div>`
    )
    .join('');

  grid.querySelectorAll('.card').forEach((card) => {
    const pick = () => {
      grid.querySelectorAll('.card').forEach((c) => c.classList.remove('selected'));
      card.classList.add('selected');
      state.projectType = card.dataset.id;
    };
    card.addEventListener('click', pick);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        pick();
      }
    });
  });
}

function initFeatures() {
  const g = $('#features-grid');
  g.innerHTML = features
    .map(
      (f) => `
    <label class="check">
      <input type="checkbox" value="${f.id}" />
      <span>${f.label}</span>
    </label>`
    )
    .join('');
  g.querySelectorAll('input').forEach((inp) => {
    inp.addEventListener('change', () => {
      if (inp.checked) state.featureIds.add(inp.value);
      else state.featureIds.delete(inp.value);
    });
  });
}

function initDelivery() {
  const el = $('#delivery-options');
  el.innerHTML = delivery
    .map(
      (d, i) => `
    <label>
      <input type="radio" name="delivery" value="${d.weeks}" ${i === 1 ? 'checked' : ''} />
      <span>${d.label}</span>
    </label>`
    )
    .join('');
  state.deliveryWeeks = 4;
  el.querySelectorAll('input[name="delivery"]').forEach((inp) => {
    inp.addEventListener('change', () => {
      state.deliveryWeeks = Number(inp.value);
    });
  });
}

function validateStep() {
  if (state.step === 1 && !state.projectType) {
    alert('Elige un tipo de proyecto.');
    return false;
  }
  return true;
}

$('#btn-next').addEventListener('click', () => {
  if (!validateStep()) return;
  if (state.step < 4) showStep(state.step + 1);
});

$('#btn-prev').addEventListener('click', () => {
  if (state.step > 1) showStep(state.step - 1);
});

function saveQuote(showMessage) {
  const email = ($('#contact-email').value || '').trim();
  const err = $('#quote-err');
  err.classList.add('hidden');
  fetch(API + '/api/quotes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      projectType: state.projectType,
      features: [...state.featureIds],
      deliveryWeeks: state.deliveryWeeks,
      contactEmail: email,
    }),
  })
    .then((r) => r.json())
    .then((data) => {
      if (data.id) {
        state.savedQuoteId = data.id;
        if (showMessage) {
          err.textContent = 'Cotización guardada. ID: ' + data.id;
          err.style.color = '#15803d';
          err.classList.remove('hidden');
        }
      } else {
        err.textContent = data.error || 'No se pudo guardar';
        err.style.color = '#b91c1c';
        err.classList.remove('hidden');
      }
    })
    .catch(() => {
      err.textContent = 'Error de red o servidor.';
      err.style.color = '#b91c1c';
      err.classList.remove('hidden');
    });
}

$('#save-quote').addEventListener('click', () => {
  saveQuote(true);
});

const chatPanel = $('#chat-panel');
const chatMessages = $('#chat-messages');

function addBubble(text, who) {
  const d = document.createElement('div');
  d.className = 'bubble ' + (who === 'user' ? 'user' : 'bot');
  d.textContent = text;
  chatMessages.appendChild(d);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function sendChat() {
  const inp = $('#chat-input');
  const msg = inp.value.trim();
  if (!msg) return;
  inp.value = '';
  addBubble(msg, 'user');
  fetch(API + '/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: msg }),
  })
    .then((r) => r.json())
    .then((data) => addBubble(data.reply || '…', 'bot'))
    .catch(() => addBubble('No hay conexión con el servidor.', 'bot'));
}

$('#fab-chat').addEventListener('click', () => {
  chatPanel.classList.toggle('open');
  if (chatPanel.classList.contains('open') && chatMessages.children.length === 0) {
    addBubble(
      'Hola. Pregúntame sobre plazos, costos, MVP, seguridad o desarrollo web y móvil.',
      'bot'
    );
  }
});

$('#chat-close').addEventListener('click', () => chatPanel.classList.remove('open'));
$('#chat-send').addEventListener('click', sendChat);
$('#chat-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') sendChat();
});

fetch(API + '/api/config')
  .then((r) => r.json())
  .then((cfg) => {
    const num = (cfg.whatsappNumber || '').replace(/\D/g, '');
    const a = $('#fab-wa');
    if (num) {
      a.href = 'https://wa.me/' + num + '?text=' + encodeURIComponent('Hola, quiero información sobre CotizApp.');
    } else {
      a.href = '#';
      a.title = 'Configura WHATSAPP_NUMBER en el servidor';
      a.addEventListener('click', (e) => {
        e.preventDefault();
        alert('Configura la variable WHATSAPP_NUMBER en el backend (.env).');
      });
    }
  })
  .catch(() => {});

let wi = 0;
setInterval(() => {
  wi = (wi + 1) % words.length;
  const el = $('#rotating-word');
  if (el) el.textContent = words[wi];
}, 2800);

initProjectGrid();
initFeatures();
initDelivery();
renderStepper();
