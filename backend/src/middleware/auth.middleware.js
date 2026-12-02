import * as authService from '../services/auth.service.js';
import { SESSION_COOKIE } from '../config/env.js';
import { HttpError, parseCookies } from '../utils/http.js';

/* A tab carries its own session in `Authorization: Bearer`, so an admin tab
   and a presenter tab can be open side by side in one browser (a cookie is
   shared by every tab and the second sign-in replaced the first). The cookie
   is the fallback for anything that cannot send a header. */
export function tokenOf(req) {
  const auth = String(req.headers.authorization || '');
  const m = /^Bearer\s+(\S+)$/i.exec(auth);
  return m ? m[1] : parseCookies(req)[SESSION_COOKIE];
}

export function resolveUser(req) {
  const token = tokenOf(req);
  return authService.userForToken(token);
}

/** Route-level gate: 'none' is public, 'any' needs a session, 'admin' needs the admin role. */
export function enforce(auth, user) {
  if (auth === 'none') return;
  if (!user) throw new HttpError(401, 'Please sign in to continue');
  if (auth === 'admin' && user.role !== 'admin') {
    throw new HttpError(403, 'This action is available to admins only');
  }
}
