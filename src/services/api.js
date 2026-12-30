const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

async function request(path, options = {}, retried = false) {
  const token = localStorage.getItem('access_token');
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: 'include', // 🔑 para cookies httpOnly
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  // En /auth/* un 401 es una respuesta válida (ej: contraseña incorrecta)
  if (res.status === 401 && !retried && !path.startsWith('/auth/')) {
    if (await tryRefresh()) return request(path, options, true);
    localStorage.removeItem('access_token');
    window.dispatchEvent(new Event('auth:expired'));
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Error de red' }));
    const detalle = Object.keys(err.issues || {}).join(', ');
    throw new Error(detalle ? `${err.error}: ${detalle}` : err.error || 'Error');
  }

  return res.status === 204 ? null : res.json();
}

// Un solo refresh a la vez: el backend rota el token y dos en paralelo fallan
let refreshing = null;

function tryRefresh() {
  refreshing ??= doRefresh().finally(() => { refreshing = null; });
  return refreshing;
}

async function doRefresh() {
  try {
    const res = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    });
    if (!res.ok) return false;
    const data = await res.json();
    localStorage.setItem('access_token', data.accessToken);
    return true;
  } catch { return false; }
}

export const api = {
  auth: {
    register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
    login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
    logout: () => request('/auth/logout', { method: 'POST' }),
    forgotPassword: (email) => request('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
    resetPassword: (token, password) => request('/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, password }) }),
  },
  news: {
    list: (params = {}) => request(`/news?${new URLSearchParams(params)}`),
    detail: (slug) => request(`/news/${slug}`),
  },
  programs: { list: () => request('/programs') },
  schedule: { list: (date) => request(`/schedule${date ? `?date=${date}` : ''}`) },
  sports: { matches: (sport) => request(`/sports/matches${sport ? `?sport=${sport}` : ''}`) },
  stream: {
    metadata: (key = 'main') => request(`/stream/metadata?stream=${key}`),
    listeners: () => request('/stream/listeners'),
  },
  user: {
    me: () => request('/users/me'),
    addFavorite: (key) => request(`/users/favorites/${key}`, { method: 'POST' }),
    removeFavorite: (key) => request(`/users/favorites/${key}`, { method: 'DELETE' }),
    addReminder: (eventId) => request(`/users/reminders/${eventId}`, { method: 'POST' }),
    removeReminder: (eventId) => request(`/users/reminders/${eventId}`, { method: 'DELETE' }),
  },
};