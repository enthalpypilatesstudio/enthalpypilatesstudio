// Persistent storage for blog posts, leads and admin settings.
//
// Data lives OUTSIDE the code folder so a GitHub deploy never overwrites it and it is never
// served to the public. Location: $DATA_DIR, or ~/.enthalpy-data by default.
// On first run the three launch blog posts are copied in from server/seed/.

import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function resolveDataDir() {
  const candidates = [
    process.env.DATA_DIR,
    path.join(os.homedir(), '.enthalpy-data'),
    path.join(__dirname, '..', '.data') // last resort (git-ignored, not served)
  ].filter(Boolean);
  for (const dir of candidates) {
    try {
      fs.mkdirSync(dir, { recursive: true });
      fs.accessSync(dir, fs.constants.W_OK);
      return dir;
    } catch {
      /* try the next one */
    }
  }
  throw new Error('No writable data directory found. Set DATA_DIR.');
}

export const DATA_DIR = resolveDataDir();
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const FILES = {
  posts: path.join(DATA_DIR, 'posts.json'),
  leads: path.join(DATA_DIR, 'leads.json'),
  admin: path.join(DATA_DIR, 'admin.json'),
  secret: path.join(DATA_DIR, 'session.key')
};

function readJson(file, fallback) {
  try {
    if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    console.error(`[store] could not read ${file}:`, err.message);
    // keep a copy of the unreadable file instead of silently overwriting it later
    try { fs.copyFileSync(file, `${file}.corrupt-${Date.now()}`); } catch { /* ignore */ }
  }
  return fallback;
}

// Atomic write: write a temp file then rename, so a crash never leaves half a file.
function writeJson(file, data) {
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmp, file);
}

export const newId = (prefix) => `${prefix}_${crypto.randomBytes(6).toString('hex')}`;

// ── Session secret (persisted so logins survive restarts) ──
export function sessionSecret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  if (!fs.existsSync(FILES.secret)) {
    fs.writeFileSync(FILES.secret, crypto.randomBytes(48).toString('hex'), { mode: 0o600 });
  }
  return fs.readFileSync(FILES.secret, 'utf8').trim();
}

// ── Admin credentials override (set from the admin panel's "Change password") ──
export const readAdminOverride = () => readJson(FILES.admin, null);
export const writeAdminOverride = (data) => writeJson(FILES.admin, data);

// ── Posts ──
let postsCache = null;

function seedPosts() {
  const seedDir = path.join(__dirname, 'seed');
  const meta = JSON.parse(fs.readFileSync(path.join(seedDir, 'posts.json'), 'utf8'));
  // Stagger timestamps so the first seed post is the newest (it becomes the featured post).
  const base = Date.now();
  return meta.map((p, i) => {
    const t = new Date(base - i * 60000).toISOString();
    return {
      id: newId('post'),
      ...p,
      content: fs.readFileSync(path.join(seedDir, 'posts', `${p.slug}.html`), 'utf8'),
      status: 'published',
      publishAt: null,
      publishedAt: t,
      createdAt: t,
      updatedAt: t
    };
  });
}

export function getPosts() {
  if (!postsCache) {
    postsCache = readJson(FILES.posts, null);
    if (!Array.isArray(postsCache)) {
      postsCache = seedPosts();
      writeJson(FILES.posts, postsCache);
      console.log(`[store] seeded ${postsCache.length} blog posts into ${FILES.posts}`);
    }
  }
  return postsCache;
}

export function savePosts(posts) {
  postsCache = posts;
  writeJson(FILES.posts, posts);
}

// A post is visible to the public when published, or scheduled and its time has come.
export function isLive(post, now = Date.now()) {
  if (post.status === 'published') return true;
  if (post.status === 'scheduled' && post.publishAt) return Date.parse(post.publishAt) <= now;
  return false;
}

// Newest first. A scheduled post counts from its scheduled time.
export const postTime = (p) => Date.parse((p.status === 'scheduled' && p.publishAt) || p.publishedAt || p.createdAt || 0) || 0;
export const livePosts = () => getPosts().filter((p) => isLive(p)).sort((a, b) => postTime(b) - postTime(a));

// ── Leads ──
let leadsCache = null;
export function getLeads() {
  if (!leadsCache) leadsCache = readJson(FILES.leads, []);
  return leadsCache;
}
export function saveLeads(leads) {
  leadsCache = leads;
  writeJson(FILES.leads, leads);
}
