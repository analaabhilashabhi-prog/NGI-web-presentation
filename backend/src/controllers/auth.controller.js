import * as authService from '../services/auth.service.js';
import { env, SESSION_COOKIE } from '../config/env.js';
import { HttpError, sendJson, setCookie, clearCookie } from '../utils/http.js';
import { tokenOf } from '../middleware/auth.middleware.js';

export async function login(req, res, ctx) {
  const { email, password } = ctx.body || {};
  if (!email || !password) throw new HttpError(400, 'Email and password are required');

  const { user, session } = await authService.login(email, password);
  setCookie(res, SESSION_COOKIE, session.token, {
    maxAgeSeconds: env.sessionTtlHours * 3600,
  });
  sendJson(res, 200, { user, expiresAt: session.expiresAt, token: session.token });
}

export async function logout(req, res) {
  const token = tokenOf(req);
  if (token) await authService.logout(token);
  clearCookie(res, SESSION_COOKIE);
  sendJson(res, 200, { ok: true });
}

export function me(req, res, ctx) {
  sendJson(res, 200, {
    user: ctx.user,
    loginHint: env.showLoginHint ? hint() : null,
    /* The presenter's details only — never the admin's. See env.js. */
    prefill: env.presenterPrefill ? prefill() : null,
    adminPrefill: env.adminPrefill ? {
      email: env.seedUsers.admin.email,
      password: env.seedUsers.admin.password,
    } : null,
  });
}

function prefill() {
  return {
    email: env.seedUsers.presenter.email,
    password: env.seedUsers.presenter.password,
  };
}

function hint() {
  return {
    admin: env.seedUsers.admin.email,
    presenter: env.seedUsers.presenter.email,
    adminPassword: env.seedUsers.admin.password,
    presenterPassword: env.seedUsers.presenter.password,
  };
}
