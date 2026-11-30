import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { getPool, initDatabase, mapProjectRow, mapCertificateRow, mapAwardRow } from './db.js';
import { ADMIN_USERNAME, ADMIN_PASSWORD, generateToken, verifyToken, requireAdmin } from './auth.js';
import {
  DEFAULT_PROFILE,
  DEFAULT_ABOUT,
  DEFAULT_PROJECTS,
  DEFAULT_SKILLS,
  DEFAULT_CERTIFICATES,
  DEFAULT_AWARDS,
} from './defaults.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.join(__dirname, '..', 'dist');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  next();
});

if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
}

let dbReady = false;
let initPromise = null;

async function ensureDbInitialized() {
  if (dbReady) return true;
  if (!process.env.DATABASE_URL) return false;
  if (!initPromise) {
    initPromise = initDatabase()
      .then((ok) => {
        dbReady = ok;
        return ok;
      })
      .catch((err) => {
        initPromise = null;
        throw err;
      });
  }
  return initPromise;
}

async function requireDb(req, res, next) {
  const db = getPool();
  if (!db) {
    return res.status(200).json({
      success: false,
      connected: false,
      message: 'Neon PostgreSQL is not connected. Add DATABASE_URL to your environment variables.',
    });
  }
  try {
    const ready = await ensureDbInitialized();
    if (!ready) {
      return res.status(200).json({
        success: false,
        connected: false,
        message: 'Neon PostgreSQL is not connected.',
      });
    }
    req.db = db;
    next();
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

// ── Health ──
app.get('/api/health', async (req, res) => {
  try {
    await ensureDbInitialized();
  } catch {}
  res.json({
    ok: true,
    database: dbReady ? 'neon-postgresql' : 'disconnected',
  });
});

// ── Auth ──
app.post('/api/auth/login', (req, res) => {
  const { username = '', password = '' } = req.body || {};
  if (username.trim() === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    return res.json({
      success: true,
      token: generateToken(ADMIN_USERNAME),
    });
  }
  return res.status(401).json({ success: false, message: 'Invalid username or password.' });
});

app.get('/api/auth/verify', (req, res) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ authenticated: false });
  }
  const user = verifyToken(auth.slice(7));
  if (!user) return res.status(401).json({ authenticated: false });
  return res.json({ authenticated: true, user });
});

// ── Public Portfolio Data ──
app.get('/api/portfolio', requireDb, async (req, res) => {
  try {
    const [settingsRes, projRes, certRes, awardRes] = await Promise.all([
      req.db.query('SELECT key, value FROM portfolio_settings'),
      req.db.query('SELECT * FROM projects ORDER BY featured DESC, created_at DESC'),
      req.db.query('SELECT * FROM certificates ORDER BY created_at DESC'),
      req.db.query('SELECT * FROM awards ORDER BY created_at DESC'),
    ]);

    const settings = Object.fromEntries(settingsRes.rows.map((r) => [r.key, r.value]));

    res.json({
      success: true,
      data: {
        profile: settings.profile || DEFAULT_PROFILE,
        about: settings.about || DEFAULT_ABOUT,
        skills: settings.skills || DEFAULT_SKILLS,
        projects: projRes.rows.map(mapProjectRow),
        certificates: certRes.rows.map(mapCertificateRow),
        awards: awardRes.rows.map(mapAwardRow),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── Public Contact Message Submission ──
app.post('/api/messages', requireDb, async (req, res) => {
  try {
    const { name, email, message } = req.body || {};
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }
    const id = `msg-${Date.now()}`;
    await req.db.query(
      'INSERT INTO messages (id, name, email, message, read) VALUES ($1, $2, $3, $4, FALSE)',
      [id, name.trim(), email.trim(), message.trim()]
    );
    res.status(201).json({ success: true, id });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── Admin: Profile, About, Skills ──
app.put('/api/admin/profile', requireAdmin, requireDb, async (req, res) => {
  try {
    await req.db.query(
      `INSERT INTO portfolio_settings (key, value, updated_at)
       VALUES ('profile', $1::jsonb, NOW())
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
      [JSON.stringify(req.body)]
    );
    res.json({ success: true, data: req.body });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.put('/api/admin/about', requireAdmin, requireDb, async (req, res) => {
  try {
    await req.db.query(
      `INSERT INTO portfolio_settings (key, value, updated_at)
       VALUES ('about', $1::jsonb, NOW())
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
      [JSON.stringify(req.body)]
    );
    res.json({ success: true, data: req.body });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.put('/api/admin/skills', requireAdmin, requireDb, async (req, res) => {
  try {
    await req.db.query(
      `INSERT INTO portfolio_settings (key, value, updated_at)
       VALUES ('skills', $1::jsonb, NOW())
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
      [JSON.stringify(req.body)]
    );
    res.json({ success: true, data: req.body });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── Admin: Projects CRUD ──
app.post('/api/admin/projects', requireAdmin, requireDb, async (req, res) => {
  try {
    const p = req.body;
    const id = p.id || `proj-${Date.now()}`;
    const result = await req.db.query(
      `INSERT INTO projects (
        id, title, subtitle, category, featured, tagline, image, technologies,
        github_url, live_url, short_description, overview, problem, solution,
        role, role_details, key_features
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10,$11,$12,$13,$14,$15,$16,$17::jsonb)
      RETURNING *`,
      [
        id,
        p.title,
        p.subtitle || '',
        p.category || 'Web Application',
        Boolean(p.featured),
        p.tagline || '',
        p.image || '',
        JSON.stringify(p.technologies || []),
        p.githubUrl || '',
        p.liveUrl || '',
        p.shortDescription || '',
        p.overview || '',
        p.problem || '',
        p.solution || '',
        p.role || 'Full-Stack Developer',
        p.roleDetails || '',
        JSON.stringify(p.keyFeatures || []),
      ]
    );
    res.status(201).json({ success: true, data: mapProjectRow(result.rows[0]) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.put('/api/admin/projects/:id', requireAdmin, requireDb, async (req, res) => {
  try {
    const p = req.body;
    const result = await req.db.query(
      `UPDATE projects SET
        title=$2, subtitle=$3, category=$4, featured=$5, tagline=$6, image=$7,
        technologies=$8::jsonb, github_url=$9, live_url=$10, short_description=$11,
        overview=$12, problem=$13, solution=$14, role=$15, role_details=$16,
        key_features=$17::jsonb, updated_at=NOW()
      WHERE id=$1 RETURNING *`,
      [
        req.params.id,
        p.title,
        p.subtitle || '',
        p.category || 'Web Application',
        Boolean(p.featured),
        p.tagline || '',
        p.image || '',
        JSON.stringify(p.technologies || []),
        p.githubUrl || '',
        p.liveUrl || '',
        p.shortDescription || '',
        p.overview || '',
        p.problem || '',
        p.solution || '',
        p.role || 'Full-Stack Developer',
        p.roleDetails || '',
        JSON.stringify(p.keyFeatures || []),
      ]
    );
    if (result.rowCount === 0) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: mapProjectRow(result.rows[0]) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.delete('/api/admin/projects/:id', requireAdmin, requireDb, async (req, res) => {
  try {
    await req.db.query('DELETE FROM projects WHERE id=$1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── Admin: Certificates CRUD ──
app.post('/api/admin/certificates', requireAdmin, requireDb, async (req, res) => {
  try {
    const c = req.body;
    const id = c.id || `cert-${Date.now()}`;
    const result = await req.db.query(
      `INSERT INTO certificates (id, title, issuer, date, credential_url, file_data, file_name, description)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [
        id,
        c.title,
        c.issuer,
        c.date || '',
        c.credentialUrl || '',
        c.fileData || '',
        c.fileName || '',
        c.description || '',
      ]
    );
    res.status(201).json({ success: true, data: mapCertificateRow(result.rows[0]) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.put('/api/admin/certificates/:id', requireAdmin, requireDb, async (req, res) => {
  try {
    const c = req.body;
    const result = await req.db.query(
      `UPDATE certificates SET title=$2, issuer=$3, date=$4, credential_url=$5, file_data=$6, file_name=$7, description=$8
       WHERE id=$1 RETURNING *`,
      [
        req.params.id,
        c.title,
        c.issuer,
        c.date || '',
        c.credentialUrl || '',
        c.fileData || '',
        c.fileName || '',
        c.description || '',
      ]
    );
    res.json({ success: true, data: mapCertificateRow(result.rows[0]) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.delete('/api/admin/certificates/:id', requireAdmin, requireDb, async (req, res) => {
  try {
    await req.db.query('DELETE FROM certificates WHERE id=$1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── Admin: Awards CRUD ──
app.post('/api/admin/awards', requireAdmin, requireDb, async (req, res) => {
  try {
    const a = req.body;
    const id = a.id || `award-${Date.now()}`;
    const result = await req.db.query(
      `INSERT INTO awards (id, title, organization, date, file_data, file_name, description)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [id, a.title, a.organization, a.date || '', a.fileData || '', a.fileName || '', a.description || '']
    );
    res.status(201).json({ success: true, data: mapAwardRow(result.rows[0]) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.put('/api/admin/awards/:id', requireAdmin, requireDb, async (req, res) => {
  try {
    const a = req.body;
    const result = await req.db.query(
      `UPDATE awards SET title=$2, organization=$3, date=$4, file_data=$5, file_name=$6, description=$7
       WHERE id=$1 RETURNING *`,
      [req.params.id, a.title, a.organization, a.date || '', a.fileData || '', a.fileName || '', a.description || '']
    );
    res.json({ success: true, data: mapAwardRow(result.rows[0]) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.delete('/api/admin/awards/:id', requireAdmin, requireDb, async (req, res) => {
  try {
    await req.db.query('DELETE FROM awards WHERE id=$1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── Admin: Messages Inbox ──
app.get('/api/admin/messages', requireAdmin, requireDb, async (req, res) => {
  try {
    const result = await req.db.query('SELECT * FROM messages ORDER BY created_at DESC');
    res.json({
      success: true,
      data: result.rows.map((r) => ({
        id: r.id,
        name: r.name,
        email: r.email,
        message: r.message,
        read: r.read,
        createdAt: r.created_at,
      })),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.patch('/api/admin/messages/:id', requireAdmin, requireDb, async (req, res) => {
  try {
    const { read } = req.body;
    await req.db.query('UPDATE messages SET read=$2 WHERE id=$1', [req.params.id, Boolean(read)]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.delete('/api/admin/messages/:id', requireAdmin, requireDb, async (req, res) => {
  try {
    await req.db.query('DELETE FROM messages WHERE id=$1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── Admin: Reset Defaults ──
app.post('/api/admin/reset', requireAdmin, requireDb, async (req, res) => {
  try {
    await req.db.query('DELETE FROM projects');
    await req.db.query('DELETE FROM certificates');
    await req.db.query('DELETE FROM awards');
    await req.db.query('DELETE FROM portfolio_settings');
    await // ── SPA Fallback for Render (serves /, /admin, etc.) ──
app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api')) {
    return next();
  }
  const indexFile = path.join(DIST_DIR, 'index.html');
  if (fs.existsSync(indexFile)) {
    return res.sendFile(indexFile);
  }
  next();
});

initDatabase();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── SPA Fallback for Render (serves /, /admin, etc.) ──
app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api')) {
    return next();
  }
  const indexFile = path.join(DIST_DIR, 'index.html');
  if (fs.existsSync(indexFile)) {
    return res.sendFile(indexFile);
  }
  next();
});

if (!process.env.VERCEL) {
  ensureDbInitialized()
    .catch((err) => {
      console.error('❌ Neon PostgreSQL init error:', err.message);
    })
    .finally(() => {
      app.listen(PORT, () => {
        console.log(`🚀 Portfolio API Server listening on http://localhost:${PORT}`);
      });
    });
}

export default app;
