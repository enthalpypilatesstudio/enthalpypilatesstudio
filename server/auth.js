// Admin login: scrypt password hashes + signed, HttpOnly session cookie. No extra packages.
//
// Where the login comes from, in priority order:
//   1. The password set from the admin panel ("Change password"), stored in the data folder.
//   2. ADMIN_USERNAME / ADMIN_PASSWORD_HASH environment variables.
//   3. server/admin-credentials.json in the repo (username + password HASH only, never the password).

import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { readAdminOverride, writeAdminOverride, sessionSecret } from './store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const COOKIE = 'ent_admin';
const SESSION_HOURS = 12;
const SCRYPT = { N: 16384, r: 8, p: 1, keylen: 64 };

export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, SCRYPT.keylen, { N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p, maxmem: 64 * 1024 * 1024 }).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

function verifyPassword(password, stored) {
  const [algo, salt, hash] = String(stored || '').split('$');
  if (algo !== 'scrypt' || !salt || !hash) return false;
  const check = hashPassword(password, salt).split('$')[2];
  const a = Buffer.from(check, 'hex');
  const b = Buffer.from(hash, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function credentials() {
  const override = readAdminOverride();
  if (override?.username && override?.passwordHash) return override;
  if (process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD_HASH) {
    return { username: process.env.ADMIN_USERNAME, passwordHash: process.env.ADMIN_PASSWORD_HASH };
  }
  return JSON.parse(fs.readFileSync(path.join(__dirname, 'admin-credentials.json'), 'utf8'));
}

// ── Signed session tokens ──
const sign = (data) => crypto.createHmac('sha256', sessionSecret()).update(data).digest('base64url');

function makeToken(username) {
  const payload = Buffer.from(JSON.stringify({ u: username, exp: Date.now() + SESSION_HOURS * 3600e3 })).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

function readToken(token) {
  const [payload, sig] = String(token || '').split('.');
  if (!payload || !sig) return null;
  const expected = sign(payload);
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (data.exp < Date.now() || data.u !== credentials().username) return null;
    return data;
  } catch {
    return null;
  }
}

function getCookie(req, name) {
  const header = req.headers.cookie || '';
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return null;
}

function setCookie(req, res, value, maxAgeSec) {
  const secure = req.secure || req.headers['x-forwarded-proto'] === 'https';
  res.setHeader('Set-Cookie', `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAgeSec}${secure ? '; Secure' : ''}`);
}

export const isAdmin = (req) => Boolean(readToken(getCookie(req, COOKIE)));

export function requireAdmin(req, res, next) {
  if (!isAdmin(req)) return res.status(401).json({ error: 'Please log in again.' });
  // Extra CSRF guard on top of SameSite=Strict: writes must be JSON from our own pages.
  if (req.method !== 'GET' && !String(req.headers['content-type'] || '').includes('application/json')) {
    return res.status(415).json({ error: 'Unsupported request.' });
  }
  next();
}

// ── Brute-force protection: 5 wrong passwords per IP → 15 minute lock ──
const failures = new Map();
const LOCK_MS = 15 * 60e3;

export function login(req, res) {
  const ip = req.ip;
  const f = failures.get(ip);
  if (f && f.count >= 5 && Date.now() - f.last < LOCK_MS) {
    return res.status(429).json({ error: 'Too many attempts. Try again in 15 minutes.' });
  }
  const { username, password } = req.body || {};
  const creds = credentials();
  const ok = typeof username === 'string' && typeof password === 'string'
    && username.trim().toLowerCase() === creds.username.toLowerCase()
    && verifyPassword(password, creds.passwordHash);
  if (!ok) {
    const cur = failures.get(ip) || { count: 0, last: 0 };
    failures.set(ip, { count: Date.now() - cur.last > LOCK_MS ? 1 : cur.count + 1, last: Date.now() });
    return res.status(401).json({ error: 'Wrong username or password.' });
  }
  failures.delete(ip);
  setCookie(req, res, makeToken(creds.username), SESSION_HOURS * 3600);
  res.json({ ok: true, username: creds.username });
}

export function logout(req, res) {
  setCookie(req, res, '', 0);
  res.json({ ok: true });
}

export function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body || {};
  const creds = credentials();
  if (!verifyPassword(String(currentPassword || ''), creds.passwordHash)) {
    return res.status(400).json({ error: 'Current password is wrong.' });
  }
  if (typeof newPassword !== 'string' || newPassword.length < 10) {
    return res.status(400).json({ error: 'New password must be at least 10 characters.' });
  }
  writeAdminOverride({ username: creds.username, passwordHash: hashPassword(newPassword), changedAt: new Date().toISOString() });
  setCookie(req, res, makeToken(creds.username), SESSION_HOURS * 3600);
  res.json({ ok: true });
}
