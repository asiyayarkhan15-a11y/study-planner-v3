// src/lib/storage.js
// Unified storage layer. Routes calls to either the API (signed-in)
// or local AsyncStorage (guest mode). All screens use this — they
// don't need to know which mode is active.

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as api from './api';

const KEYS = {
  subjects: '@guest_subjects',
  tasks: '@guest_tasks',
  sessions: '@guest_sessions',
  notes: '@guest_notes',
  topics: '@guest_topics',
};

function genId() {
  return `local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

async function getCollection(key) {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

async function setCollection(key, items) {
  await AsyncStorage.setItem(key, JSON.stringify(items));
}

// ctx = { mode: 'guest' | 'remote', apiUrl, token }
export function makeStorage(ctx) {
  const remote = ctx.mode === 'remote';

  return {
    isGuest: !remote,

    // ===== Subjects =====
    listSubjects: () => remote
      ? api.listSubjects(ctx.apiUrl, ctx.token)
      : getCollection(KEYS.subjects),

    createSubject: async (payload) => {
      if (remote) return api.createSubject(ctx.apiUrl, ctx.token, payload);
      const items = await getCollection(KEYS.subjects);
      const doc = {
        _id: genId(),
        name: payload.name,
        color: payload.color || '#E8B98F',
        notes: payload.notes || '',
        createdAt: new Date().toISOString(),
      };
      items.unshift(doc);
      await setCollection(KEYS.subjects, items);
      return doc;
    },

    updateSubject: async (id, payload) => {
      if (remote) return api.updateSubject(ctx.apiUrl, ctx.token, id, payload);
      const items = await getCollection(KEYS.subjects);
      const next = items.map((x) => x._id === id ? { ...x, ...payload } : x);
      await setCollection(KEYS.subjects, next);
      return next.find((x) => x._id === id);
    },

    deleteSubject: async (id) => {
      if (remote) return api.deleteSubject(ctx.apiUrl, ctx.token, id);
      const items = await getCollection(KEYS.subjects);
      await setCollection(KEYS.subjects, items.filter((x) => x._id !== id));
      return { ok: true };
    },

    // ===== Tasks =====
    listTasks: () => remote
      ? api.listTasks(ctx.apiUrl, ctx.token)
      : getCollection(KEYS.tasks),

    createTask: async (payload) => {
      if (remote) return api.createTask(ctx.apiUrl, ctx.token, payload);
      const items = await getCollection(KEYS.tasks);
      const doc = {
        _id: genId(),
        title: payload.title,
        subjectId: payload.subjectId || null,
        dueDate: payload.dueDate || null,
        notes: payload.notes || '',
        priority: payload.priority || false,
        done: false,
        createdAt: new Date().toISOString(),
      };
      items.push(doc);
      items.sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''));
      await setCollection(KEYS.tasks, items);
      return doc;
    },

    toggleTask: async (id) => {
      if (remote) return api.toggleTask(ctx.apiUrl, ctx.token, id);
      const items = await getCollection(KEYS.tasks);
      const next = items.map((t) => {
        if (t._id !== id) return t;
        const done = !t.done;
        return { ...t, done, completedAt: done ? new Date().toISOString() : null };
      });
      await setCollection(KEYS.tasks, next);
      return next.find((t) => t._id === id);
    },

    deleteTask: async (id) => {
      if (remote) return api.deleteTask(ctx.apiUrl, ctx.token, id);
      const items = await getCollection(KEYS.tasks);
      await setCollection(KEYS.tasks, items.filter((x) => x._id !== id));
      return { ok: true };
    },

    // ===== Sessions =====
    listSessions: () => remote
      ? api.listSessions(ctx.apiUrl, ctx.token)
      : getCollection(KEYS.sessions),

    logSession: async (payload) => {
      if (remote) return api.logSession(ctx.apiUrl, ctx.token, payload);
      const items = await getCollection(KEYS.sessions);
      const doc = {
        _id: genId(),
        minutes: Number(payload.minutes),
        subjectId: payload.subjectId || null,
        endedAt: new Date().toISOString(),
      };
      items.unshift(doc);
      await setCollection(KEYS.sessions, items);
      return doc;
    },

    // ===== Notes =====
    listNotes: () => remote
      ? api.listNotes(ctx.apiUrl, ctx.token)
      : getCollection(KEYS.notes),

    createNote: async (payload) => {
      if (remote) return api.createNote(ctx.apiUrl, ctx.token, payload);
      const items = await getCollection(KEYS.notes);
      const now = new Date().toISOString();
      const doc = {
        _id: genId(),
        title: payload.title,
        body: payload.body || '',
        subjectId: payload.subjectId || null,
        pinned: !!payload.pinned,
        createdAt: now,
        updatedAt: now,
      };
      items.unshift(doc);
      await setCollection(KEYS.notes, items);
      return doc;
    },

    updateNote: async (id, payload) => {
      if (remote) return api.updateNote(ctx.apiUrl, ctx.token, id, payload);
      const items = await getCollection(KEYS.notes);
      const next = items.map((x) => x._id === id
        ? { ...x, ...payload, updatedAt: new Date().toISOString() }
        : x);
      next.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
      await setCollection(KEYS.notes, next);
      return next.find((x) => x._id === id);
    },

    deleteNote: async (id) => {
      if (remote) return api.deleteNote(ctx.apiUrl, ctx.token, id);
      const items = await getCollection(KEYS.notes);
      await setCollection(KEYS.notes, items.filter((x) => x._id !== id));
      return { ok: true };
    },

    // ===== Topics =====
    listTopics: () => remote
      ? api.listTopics(ctx.apiUrl, ctx.token)
      : getCollection(KEYS.topics),

    createTopic: async (payload) => {
      if (remote) return api.createTopic(ctx.apiUrl, ctx.token, payload);
      const items = await getCollection(KEYS.topics);
      const doc = {
        _id: genId(),
        name: payload.name,
        subjectId: payload.subjectId,
        status: payload.status || 'not_started',
        order: Date.now(),
        createdAt: new Date().toISOString(),
      };
      items.push(doc);
      await setCollection(KEYS.topics, items);
      return doc;
    },

    updateTopic: async (id, payload) => {
      if (remote) return api.updateTopic(ctx.apiUrl, ctx.token, id, payload);
      const items = await getCollection(KEYS.topics);
      const next = items.map((x) => x._id === id ? { ...x, ...payload } : x);
      await setCollection(KEYS.topics, next);
      return next.find((x) => x._id === id);
    },

    deleteTopic: async (id) => {
      if (remote) return api.deleteTopic(ctx.apiUrl, ctx.token, id);
      const items = await getCollection(KEYS.topics);
      await setCollection(KEYS.topics, items.filter((x) => x._id !== id));
      return { ok: true };
    },

    // ===== Streak (computed) =====
    getStreak: async () => {
      if (remote) return api.getStreak(ctx.apiUrl, ctx.token);
      const [sessions, tasks] = await Promise.all([
        getCollection(KEYS.sessions),
        getCollection(KEYS.tasks),
      ]);
      const days = new Set();
      for (const s of sessions) if (s.endedAt) days.add(s.endedAt.slice(0, 10));
      for (const t of tasks) if (t.done && t.completedAt) days.add(t.completedAt.slice(0, 10));
      let streak = 0;
      const today = new Date();
      for (let i = 0; i < 365; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const key = d.toISOString().slice(0, 10);
        if (days.has(key)) streak++;
        else if (i > 0) break;
      }
      return { streak, activeDays: Array.from(days) };
    },

    // ===== Hour pattern (computed) =====
    getHourPattern: async (days = 30) => {
      if (remote) return api.getHourPattern(ctx.apiUrl, ctx.token, days);
      const sessions = await getCollection(KEYS.sessions);
      const since = new Date();
      since.setDate(since.getDate() - days);
      const sinceIso = since.toISOString();
      const hours = Array(24).fill(0);
      for (const s of sessions) {
        if (!s.endedAt || s.endedAt < sinceIso) continue;
        const h = new Date(s.endedAt).getHours();
        hours[h] += s.minutes || 0;
      }
      return { hours };
    },

    // Wipe all guest data
    wipeGuestData: async () => {
      await AsyncStorage.multiRemove(Object.values(KEYS));
    },
  };
}
