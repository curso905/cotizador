import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { Quote } from './models/Quote.js';
import { User } from './models/User.js';
import { replyChatbot } from './lib/chatbot.js';
import { signAdminToken, requireAuth } from './lib/auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3001;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cotizapp';

const app = express();
app.use(cors());
app.use(express.json());

const basePrices = {
  web: 15000,
  mobile: 25000,
  ecommerce: 30000,
  custom: 40000,
  dashboard: 20000,
  ai: 18000,
};

function computeEstimate({ projectType, features = [], deliveryWeeks = 4 }) {
  const base = basePrices[projectType] ?? 20000;
  let mult = 1;
  const f = new Set(features);
  if (f.has('auth')) mult += 0.12;
  if (f.has('payments')) mult += 0.18;
  if (f.has('admin')) mult += 0.1;
  if (f.has('api')) mult += 0.08;
  if (f.has('analytics')) mult += 0.06;
  if (deliveryWeeks <= 2) mult += 0.2;
  else if (deliveryWeeks <= 4) mult += 0.08;
  return Math.round(base * mult);
}

app.post('/api/chat', (req, res) => {
  const msg = String(req.body?.message ?? '').trim();
  if (!msg) return res.status(400).json({ error: 'message requerido' });
  res.json({ reply: replyChatbot(msg) });
});

app.get('/api/estimate', (req, res) => {
  const projectType = req.query.projectType;
  const features = String(req.query.features || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const deliveryWeeks = Number(req.query.deliveryWeeks) || 4;
  if (!projectType || !basePrices[projectType]) {
    return res.status(400).json({ error: 'projectType inválido' });
  }
  const estimatedTotal = computeEstimate({ projectType, features, deliveryWeeks });
  res.json({ estimatedTotal, currency: 'MXN' });
});

app.post('/api/quotes', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Base de datos no disponible. Configura MONGODB_URI.' });
    }
    const { projectType, features, deliveryWeeks, contactEmail } = req.body ?? {};
    if (!projectType || !basePrices[projectType]) {
      return res.status(400).json({ error: 'projectType inválido' });
    }
    const estimatedTotal = computeEstimate({
      projectType,
      features: Array.isArray(features) ? features : [],
      deliveryWeeks: Number(deliveryWeeks) || 4,
    });
    const cleanEmail = String(contactEmail ?? '').trim().toLowerCase();
    const doc = await Quote.create({
      projectType,
      features: Array.isArray(features) ? features : [],
      deliveryWeeks: Number(deliveryWeeks) || 4,
      estimatedTotal,
      contactEmail: cleanEmail,
    });
    if (cleanEmail) {
      await User.updateOne(
        { email: cleanEmail },
        { $set: { lastQuoteAt: new Date() }, $inc: { quotesCount: 1 } },
        { upsert: true }
      );
    }
    res.json({ id: doc._id, estimatedTotal, currency: 'MXN' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'No se pudo guardar la cotización' });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, db: mongoose.connection.readyState === 1 });
});

app.get('/api/config', (_req, res) => {
  res.json({ whatsappNumber: process.env.WHATSAPP_NUMBER || '' });
});

app.post('/api/auth/login', (req, res) => {
  try {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');
    const adminEmail = String(process.env.ADMIN_EMAIL ?? '').trim().toLowerCase();
    const adminPassword = String(process.env.ADMIN_PASSWORD ?? '');
    if (!adminEmail || !adminPassword || !process.env.JWT_SECRET) {
      return res.status(500).json({ error: 'Admin no configurado en el servidor' });
    }
    if (email !== adminEmail || password !== adminPassword) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }
    res.json({ token: signAdminToken() });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Error al iniciar sesión' });
  }
});

app.get('/api/secure/quotes', requireAuth, async (_req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Base de datos no disponible' });
    }
    const quotes = await Quote.find({})
      .sort({ createdAt: -1 })
      .lean();
    res.json({ quotes });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'No se pudieron listar cotizaciones' });
  }
});

app.patch('/api/secure/quotes/:id', requireAuth, async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Base de datos no disponible' });
    }
    const { status, followUpNotes, nextFollowUpAt } = req.body ?? {};
    const allowed = ['nuevo', 'contactado', 'propuesta', 'ganado', 'perdido'];
    const update = {};
    if (status != null && allowed.includes(String(status))) update.status = status;
    if (followUpNotes != null) update.followUpNotes = String(followUpNotes);
    if (nextFollowUpAt !== undefined) {
      const d = nextFollowUpAt ? new Date(nextFollowUpAt) : null;
      update.nextFollowUpAt = d && !Number.isNaN(d.getTime()) ? d : null;
    }
    const doc = await Quote.findByIdAndUpdate(req.params.id, { $set: update }, { new: true }).lean();
    if (!doc) return res.status(404).json({ error: 'Cotización no encontrada' });
    res.json({ quote: doc });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'No se pudo actualizar' });
  }
});

app.get('/api/secure/users', requireAuth, async (_req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Base de datos no disponible' });
    }
    const users = await User.find({}, { email: 1, quotesCount: 1, lastQuoteAt: 1, createdAt: 1 })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ users });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'No se pudo listar usuarios' });
  }
});

app.use(express.static(path.join(__dirname, '../frontend')));

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

async function main() {
  try {
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log('MongoDB conectado');
  } catch (e) {
    console.warn('MongoDB no disponible:', e.message);
    console.warn('Las cotizaciones no se guardarán hasta configurar MONGODB_URI.');
  }
  app.listen(PORT, () => {
    console.log(`CotizApp http://localhost:${PORT}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
