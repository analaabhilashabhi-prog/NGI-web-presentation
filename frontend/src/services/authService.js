import { api } from './api.js';
import { setToken } from '../utils/tabSession.js';

export function fetchSession() {
  return api.get('/auth/me');
}

export async function login(email, password) {
  const res = await api.post('/auth/login', { email, password });
  setToken(res?.token || '');
  return res;
}

export async function logout() {
  try { return await api.post('/auth/logout', {}); } finally { setToken(''); }
}
