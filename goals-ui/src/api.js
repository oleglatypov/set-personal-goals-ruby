// src/api.js
const API_BASE = import.meta.env.VITE_API_BASE || '/api';
const jsonHeaders = { 'Content-Type': 'application/json' };

/** GOALS */
export async function fetchGoals({ status, sort, page, perPage, tag }) {
  const params = new URLSearchParams();
  if (status && status !== 'all') params.set('status', status); // active | archived
  if (sort)    params.set('sort', sort);                        // created_at | name
  if (page)    params.set('page', String(page));
  if (perPage) params.set('per_page', String(perPage));
  if (tag)     params.set('tag', tag);

  const res = await fetch(`${API_BASE}/goals?${params.toString()}`);
  if (!res.ok) throw new Error(`Failed to fetch goals: ${res.status}`);
  return res.json();
}

export async function createGoal({ name, target_cents, tags }) {
  const res = await fetch(`${API_BASE}/goals`, {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify({ name, target_cents, tags }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function archiveGoal(id) {
  const res = await fetch(`${API_BASE}/goals/${id}/archive`, { method: 'POST' });
  if (!res.ok) throw new Error('Archive failed');
  return res.json();
}

export async function unarchiveGoal(id) {
  const res = await fetch(`${API_BASE}/goals/${id}/unarchive`, { method: 'POST' });
  if (!res.ok) throw new Error('Unarchive failed');
  return res.json();
}

export async function fetchForecast(id, rate = 0.05) {
  const res = await fetch(`${API_BASE}/goals/${id}/forecast?rate=${rate}`);
  if (!res.ok) throw new Error('Forecast failed');
  return res.json();
}

/** TRANSACTIONS */
export async function importTransactions(transactions, idempotencyKey) {
  const res = await fetch(`${API_BASE}/transactions/import`, {
    method: 'POST',
    headers: {
      ...jsonHeaders,
      ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
    },
    body: JSON.stringify({ transactions }),
  });
  if (!res.ok && res.status !== 200) throw new Error(`Import failed (${res.status})`);
  return res.json();
}

/** USERS */
export async function createUser({ first_name, last_name, email, password }) {
  const res = await fetch(`${API_BASE}/users`, {
    method: 'POST',
    headers: jsonHeaders, // <-- fixed var name
    body: JSON.stringify({ first_name, last_name, email, password }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function fetchUser(id) {
  const res = await fetch(`${API_BASE}/users/${id}`);
  if (!res.ok) throw new Error(`Fetch user failed (${res.status})`);
  return res.json();
}

export async function deleteUser(id) {
  const res = await fetch(`${API_BASE}/users/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error(`Delete user failed (${res.status})`);
  return res.json();
} 

export async function updateGoalRating(id, rating) {
  const res = await fetch(`${API_BASE}/goals/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rating })
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}