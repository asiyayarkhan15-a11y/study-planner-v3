// server.js - Study Planner backend v3
// Adds notes, topics (mastery), and hour-pattern stats.

const dns = require('dns');
try { dns.setDefaultResultOrder('ipv4first'); } catch (_) {}

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { MongoClient, ObjectId } = require('mongodb');

const PORT = process.env.PORT || 4000;
const MONGODB_URI = process.env.MONGODB_URI;
const DB_NAME = process.env.DB_NAME || 'studyplanner';
const JWT_SECRET = process.env.JWT_SECRET || 'change-me-in-production';

if (!MONGODB_URI) {
  console.error('[ERROR] MONGODB_URI is missing in .env');
  process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

let db;

function oid(id) { try { return new ObjectId(id); } catch { return id; } }
function asyncRoute(fn) {
  return (req, res) => Promise.resolve(fn(req, res)).catch((err) => {
    console.error(err);
    res.status(500).json({ error: err.message });
  });
}
function signToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), email: user.email, name: user.name },
    JWT_SECRET,
    { expiresIn: '30d' }
  );
}
function authRequired(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'No token provided' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = payload.sub;
    req.user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}
function pickColor() {
  const colors = ['#E8B98F', '#A8C490', '#FF7B5F', '#F0C674', '#8FB4D8', '#C4A8D8'];
  return colors[Math.floor(Math.random() * colors.length)];
}

app.get('/health', (_req, res) => res.json({ ok: true, time: new Date().toISOString() }));

// ---------- Auth ----------
app.post('/auth/signup', asyncRoute(async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password) return res.status(400).json({ error: 'Name, email and password are required' });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });
  const emailLower = email.toLowerCase().trim();
  if (await db.collection('users').findOne({ email: emailLower })) {
    return res.status(409).json({ error: 'An account with that email already exists' });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const userDoc = {
    name: name.trim(),
    email: emailLower,
    passwordHash,
    avatarColor: pickColor(),
    createdAt: new Date().toISOString(),
  };
  const { insertedId } = await db.collection('users').insertOne(userDoc);
  const user = { ...userDoc, _id: insertedId };
  res.json({
    token: signToken(user),
    user: { _id: insertedId.toString(), name: user.name, email: user.email, avatarColor: user.avatarColor },
  });
}));

app.post('/auth/login', asyncRoute(async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });
  const user = await db.collection('users').findOne({ email: email.toLowerCase().trim() });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  res.json({
    token: signToken(user),
    user: { _id: user._id.toString(), name: user.name, email: user.email, avatarColor: user.avatarColor || '#E8B98F' },
  });
}));

app.get('/auth/me', authRequired, asyncRoute(async (req, res) => {
  const user = await db.collection('users').findOne({ _id: oid(req.userId) });
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ _id: user._id.toString(), name: user.name, email: user.email, avatarColor: user.avatarColor || '#E8B98F' });
}));

app.patch('/auth/me', authRequired, asyncRoute(async (req, res) => {
  const { name, avatarColor } = req.body || {};
  const update = {};
  if (name) update.name = name.trim();
  if (avatarColor) update.avatarColor = avatarColor;
  if (!Object.keys(update).length) return res.status(400).json({ error: 'Nothing to update' });
  await db.collection('users').updateOne({ _id: oid(req.userId) }, { $set: update });
  const user = await db.collection('users').findOne({ _id: oid(req.userId) });
  res.json({ _id: user._id.toString(), name: user.name, email: user.email, avatarColor: user.avatarColor });
}));

// ---------- Subjects ----------
app.get('/subjects', authRequired, asyncRoute(async (req, res) => {
  const items = await db.collection('subjects').find({ userId: req.userId }).sort({ createdAt: -1 }).toArray();
  res.json(items.map((x) => ({ ...x, _id: x._id.toString() })));
}));

app.post('/subjects', authRequired, asyncRoute(async (req, res) => {
  const { name, color, notes } = req.body || {};
  if (!name) return res.status(400).json({ error: 'name is required' });
  const doc = {
    userId: req.userId, name, color: color || '#E8B98F',
    notes: notes || '', createdAt: new Date().toISOString(),
  };
  const { insertedId } = await db.collection('subjects').insertOne(doc);
  res.json({ ...doc, _id: insertedId.toString() });
}));

app.patch('/subjects/:id', authRequired, asyncRoute(async (req, res) => {
  const update = {};
  ['name', 'color', 'notes'].forEach(k => {
    if (req.body[k] !== undefined) update[k] = req.body[k];
  });
  await db.collection('subjects').updateOne({ _id: oid(req.params.id), userId: req.userId }, { $set: update });
  const item = await db.collection('subjects').findOne({ _id: oid(req.params.id), userId: req.userId });
  res.json({ ...item, _id: item._id.toString() });
}));

app.delete('/subjects/:id', authRequired, asyncRoute(async (req, res) => {
  await db.collection('subjects').deleteOne({ _id: oid(req.params.id), userId: req.userId });
  res.json({ ok: true });
}));

// ---------- Tasks ----------
app.get('/tasks', authRequired, asyncRoute(async (req, res) => {
  const items = await db.collection('tasks').find({ userId: req.userId }).sort({ dueDate: 1 }).toArray();
  res.json(items.map((x) => ({ ...x, _id: x._id.toString() })));
}));

app.post('/tasks', authRequired, asyncRoute(async (req, res) => {
  const { title, subjectId, dueDate, notes, priority } = req.body || {};
  if (!title) return res.status(400).json({ error: 'title is required' });
  const doc = {
    userId: req.userId, title, subjectId: subjectId || null,
    dueDate: dueDate || null, notes: notes || '',
    priority: priority || false, done: false,
    createdAt: new Date().toISOString(),
  };
  const { insertedId } = await db.collection('tasks').insertOne(doc);
  res.json({ ...doc, _id: insertedId.toString() });
}));

app.post('/tasks/:id/toggle', authRequired, asyncRoute(async (req, res) => {
  const _id = oid(req.params.id);
  const current = await db.collection('tasks').findOne({ _id, userId: req.userId });
  if (!current) return res.status(404).json({ error: 'not found' });
  const done = !current.done;
  const completedAt = done ? new Date().toISOString() : null;
  await db.collection('tasks').updateOne({ _id, userId: req.userId }, { $set: { done, completedAt } });
  res.json({ ...current, _id: _id.toString(), done, completedAt });
}));

app.delete('/tasks/:id', authRequired, asyncRoute(async (req, res) => {
  await db.collection('tasks').deleteOne({ _id: oid(req.params.id), userId: req.userId });
  res.json({ ok: true });
}));

// ---------- Sessions ----------
app.get('/sessions', authRequired, asyncRoute(async (req, res) => {
  const items = await db.collection('sessions').find({ userId: req.userId }).sort({ endedAt: -1 }).limit(500).toArray();
  res.json(items.map((x) => ({ ...x, _id: x._id.toString() })));
}));

app.post('/sessions', authRequired, asyncRoute(async (req, res) => {
  const { minutes, subjectId } = req.body || {};
  if (!minutes) return res.status(400).json({ error: 'minutes is required' });
  const doc = {
    userId: req.userId,
    minutes: Number(minutes),
    subjectId: subjectId || null,
    endedAt: new Date().toISOString(),
  };
  const { insertedId } = await db.collection('sessions').insertOne(doc);
  res.json({ ...doc, _id: insertedId.toString() });
}));

// ---------- Notes ----------
app.get('/notes', authRequired, asyncRoute(async (req, res) => {
  const items = await db.collection('notes').find({ userId: req.userId }).sort({ updatedAt: -1 }).toArray();
  res.json(items.map((x) => ({ ...x, _id: x._id.toString() })));
}));

app.post('/notes', authRequired, asyncRoute(async (req, res) => {
  const { title, body, subjectId, pinned } = req.body || {};
  if (!title) return res.status(400).json({ error: 'title is required' });
  const now = new Date().toISOString();
  const doc = {
    userId: req.userId,
    title, body: body || '',
    subjectId: subjectId || null,
    pinned: !!pinned,
    createdAt: now,
    updatedAt: now,
  };
  const { insertedId } = await db.collection('notes').insertOne(doc);
  res.json({ ...doc, _id: insertedId.toString() });
}));

app.patch('/notes/:id', authRequired, asyncRoute(async (req, res) => {
  const update = { updatedAt: new Date().toISOString() };
  ['title', 'body', 'subjectId', 'pinned'].forEach(k => {
    if (req.body[k] !== undefined) update[k] = req.body[k];
  });
  await db.collection('notes').updateOne(
    { _id: oid(req.params.id), userId: req.userId },
    { $set: update }
  );
  const item = await db.collection('notes').findOne({ _id: oid(req.params.id), userId: req.userId });
  res.json({ ...item, _id: item._id.toString() });
}));

app.delete('/notes/:id', authRequired, asyncRoute(async (req, res) => {
  await db.collection('notes').deleteOne({ _id: oid(req.params.id), userId: req.userId });
  res.json({ ok: true });
}));

// ---------- Topics (mastery) ----------
app.get('/topics', authRequired, asyncRoute(async (req, res) => {
  const items = await db.collection('topics').find({ userId: req.userId }).sort({ order: 1, createdAt: 1 }).toArray();
  res.json(items.map((x) => ({ ...x, _id: x._id.toString() })));
}));

app.post('/topics', authRequired, asyncRoute(async (req, res) => {
  const { name, subjectId, status } = req.body || {};
  if (!name || !subjectId) return res.status(400).json({ error: 'name and subjectId are required' });
  const doc = {
    userId: req.userId, name, subjectId,
    status: status || 'not_started', // not_started | in_progress | mastered
    order: Date.now(),
    createdAt: new Date().toISOString(),
  };
  const { insertedId } = await db.collection('topics').insertOne(doc);
  res.json({ ...doc, _id: insertedId.toString() });
}));

app.patch('/topics/:id', authRequired, asyncRoute(async (req, res) => {
  const update = {};
  ['name', 'status'].forEach(k => {
    if (req.body[k] !== undefined) update[k] = req.body[k];
  });
  await db.collection('topics').updateOne({ _id: oid(req.params.id), userId: req.userId }, { $set: update });
  const item = await db.collection('topics').findOne({ _id: oid(req.params.id), userId: req.userId });
  res.json({ ...item, _id: item._id.toString() });
}));

app.delete('/topics/:id', authRequired, asyncRoute(async (req, res) => {
  await db.collection('topics').deleteOne({ _id: oid(req.params.id), userId: req.userId });
  res.json({ ok: true });
}));

// ---------- Streak ----------
app.get('/streak', authRequired, asyncRoute(async (req, res) => {
  const [sessions, tasks] = await Promise.all([
    db.collection('sessions').find({ userId: req.userId }).toArray(),
    db.collection('tasks').find({ userId: req.userId, done: true }).toArray(),
  ]);
  const days = new Set();
  for (const s of sessions) if (s.endedAt) days.add(s.endedAt.slice(0, 10));
  for (const t of tasks) if (t.completedAt) days.add(t.completedAt.slice(0, 10));
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    if (days.has(key)) streak++;
    else if (i > 0) break;
  }
  res.json({ streak, activeDays: Array.from(days) });
}));

// ---------- Hour pattern ----------
// Returns minutes per hour of day across last N days (default 30)
app.get('/patterns/hours', authRequired, asyncRoute(async (req, res) => {
  const days = parseInt(req.query.days || '30', 10);
  const since = new Date();
  since.setDate(since.getDate() - days);
  const sinceIso = since.toISOString();
  const sessions = await db.collection('sessions').find({
    userId: req.userId,
    endedAt: { $gte: sinceIso },
  }).toArray();
  const hours = Array(24).fill(0);
  for (const s of sessions) {
    if (!s.endedAt) continue;
    const h = new Date(s.endedAt).getHours();
    hours[h] += s.minutes || 0;
  }
  res.json({ hours });
}));

// ---------- Start ----------
(async function start() {
  console.log('Connecting to MongoDB...');
  const client = new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  try {
    await client.connect();
    await client.db('admin').command({ ping: 1 });
  } catch (err) {
    console.error('[ERROR] Could not connect to MongoDB Atlas.');
    console.error('   Reason:', err.message);
    console.error('   1. Your current IP is not in Atlas -> Network Access allowlist.');
    console.error('   2. Wrong username/password in MONGODB_URI (.env).');
    console.error('   3. Cluster is paused - check the Atlas dashboard.');
    console.error('   4. VPN/firewall blocking port 27017.');
    process.exit(1);
  }
  db = client.db(DB_NAME);
  await db.collection('users').createIndex({ email: 1 }, { unique: true });
  await db.collection('tasks').createIndex({ userId: 1, dueDate: 1 });
  await db.collection('subjects').createIndex({ userId: 1 });
  await db.collection('sessions').createIndex({ userId: 1, endedAt: -1 });
  await db.collection('notes').createIndex({ userId: 1, updatedAt: -1 });
  await db.collection('topics').createIndex({ userId: 1, subjectId: 1 });

  console.log(`[OK] Connected to MongoDB (db: ${DB_NAME})`);
  app.listen(PORT, () => {
    console.log(`[OK] API listening on http://localhost:${PORT}`);
    console.log(`     Phone should use: http://<YOUR-COMPUTER-IP>:${PORT}`);
  });
})().catch((err) => {
  console.error('[ERROR] Startup failed:', err);
  process.exit(1);
});
