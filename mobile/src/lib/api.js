// src/lib/api.js — auth-aware REST client (v3)
async function request(apiUrl, path, options = {}, token = null) {
  if (!apiUrl) throw new Error('No API URL set.');
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${apiUrl}${path}`, { ...options, headers });
  const text = await res.text();
  let data;
  try { data = text ? JSON.parse(text) : {}; } catch { data = { error: text }; }
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

// Auth
export const signup = (apiUrl, payload) =>
  request(apiUrl, '/auth/signup', { method: 'POST', body: JSON.stringify(payload) });
export const login = (apiUrl, payload) =>
  request(apiUrl, '/auth/login', { method: 'POST', body: JSON.stringify(payload) });
export const fetchMe = (apiUrl, token) =>
  request(apiUrl, '/auth/me', {}, token);
export const updateMe = (apiUrl, token, payload) =>
  request(apiUrl, '/auth/me', { method: 'PATCH', body: JSON.stringify(payload) }, token);
export const ping = (apiUrl) => request(apiUrl, '/health');

// Subjects
export const listSubjects = (apiUrl, token) =>
  request(apiUrl, '/subjects', {}, token);
export const createSubject = (apiUrl, token, payload) =>
  request(apiUrl, '/subjects', { method: 'POST', body: JSON.stringify(payload) }, token);
export const updateSubject = (apiUrl, token, id, payload) =>
  request(apiUrl, `/subjects/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }, token);
export const deleteSubject = (apiUrl, token, id) =>
  request(apiUrl, `/subjects/${id}`, { method: 'DELETE' }, token);

// Tasks
export const listTasks = (apiUrl, token) =>
  request(apiUrl, '/tasks', {}, token);
export const createTask = (apiUrl, token, payload) =>
  request(apiUrl, '/tasks', { method: 'POST', body: JSON.stringify(payload) }, token);
export const toggleTask = (apiUrl, token, id) =>
  request(apiUrl, `/tasks/${id}/toggle`, { method: 'POST' }, token);
export const deleteTask = (apiUrl, token, id) =>
  request(apiUrl, `/tasks/${id}`, { method: 'DELETE' }, token);

// Sessions
export const listSessions = (apiUrl, token) =>
  request(apiUrl, '/sessions', {}, token);
export const logSession = (apiUrl, token, payload) =>
  request(apiUrl, '/sessions', { method: 'POST', body: JSON.stringify(payload) }, token);

// Notes
export const listNotes = (apiUrl, token) =>
  request(apiUrl, '/notes', {}, token);
export const createNote = (apiUrl, token, payload) =>
  request(apiUrl, '/notes', { method: 'POST', body: JSON.stringify(payload) }, token);
export const updateNote = (apiUrl, token, id, payload) =>
  request(apiUrl, `/notes/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }, token);
export const deleteNote = (apiUrl, token, id) =>
  request(apiUrl, `/notes/${id}`, { method: 'DELETE' }, token);

// Topics
export const listTopics = (apiUrl, token) =>
  request(apiUrl, '/topics', {}, token);
export const createTopic = (apiUrl, token, payload) =>
  request(apiUrl, '/topics', { method: 'POST', body: JSON.stringify(payload) }, token);
export const updateTopic = (apiUrl, token, id, payload) =>
  request(apiUrl, `/topics/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }, token);
export const deleteTopic = (apiUrl, token, id) =>
  request(apiUrl, `/topics/${id}`, { method: 'DELETE' }, token);

// Stats
export const getStreak = (apiUrl, token) =>
  request(apiUrl, '/streak', {}, token);
export const getHourPattern = (apiUrl, token, days = 30) =>
  request(apiUrl, `/patterns/hours?days=${days}`, {}, token);
