/**
 * The sign-in belongs to the tab, not to the browser (2026-09-30).
 *
 * The session used to live in a cookie, and a cookie is shared by every tab:
 * signing in as the presenter in a second tab replaced the admin's session in
 * the first, so the admin's next change was refused ("admins only") and looked
 * as if hiding a row simply did not work. Each tab now keeps its own token in
 * sessionStorage (which survives a reload of that tab and nothing else) and
 * sends it as `Authorization: Bearer`. The cookie is never sent by the app.
 */
const KEY = 'ngi-session-token';

export function getToken() {
  try { return sessionStorage.getItem(KEY) || ''; } catch { return ''; }
}

export function setToken(token) {
  try {
    if (token) sessionStorage.setItem(KEY, token);
    else sessionStorage.removeItem(KEY);
  } catch { /* private mode: the tab simply signs in again on reload */ }
}

/** Options for a fetch to /api: this tab's token, and never the shared cookie. */
export function authed(init = {}) {
  const token = getToken();
  const headers = { ...(init.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  return { ...init, headers, credentials: 'omit' };
}
