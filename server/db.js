import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import {
  DEFAULT_PROFILE,
  DEFAULT_ABOUT,
  DEFAULT_PROJECTS,
  DEFAULT_SKILLS,
  DEFAULT_CERTIFICATES,
  DEFAULT_AWARDS,
} from './defaults.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const { Pool } = pg;

let pool = null;

export function getPool() {
  if (!process.env.DATABASE_URL) return null;
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
    });
  }
  return pool;
}

export async function initDatabase() {
  const db = getPool();
  if (!db) {
    console.warn('⚠️  DATABASE_URL is not set. Add it to .env to connect to Neon PostgreSQL.');
    return false;
  }

  const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
  await db.query(schemaSql);

  // Ensure file columns exist on already-created tables
  await db.query(`
    ALTER TABLE certificates ADD COLUMN IF NOT EXISTS file_data TEXT DEFAULT '';
    ALTER TABLE certificates ADD COLUMN IF NOT EXISTS file_name TEXT DEFAULT '';
    ALTER TABLE awards ADD COLUMN IF NOT EXISTS file_data TEXT DEFAULT '';
    ALTER TABLE awards ADD COLUMN IF NOT EXISTS file_name TEXT DEFAULT '';
  `);

  // Seed default settings if empty
  const settingsRes = await db.query('SELECT key FROM portfolio_settings');
  const existingKeys = new Set(settingsRes.rows.map((r) => r.key));

  if (!existingKeys.has('profile')) {
    await db.query(
      'INSERT INTO portfolio_settings (key, value) VALUES ($1, $2::jsonb)',
      ['profile', JSON.stringify(DEFAULT_PROFILE)]
    );
  }
  if (!existingKeys.has('about')) {
    await db.query(
      'INSERT INTO portfolio_settings (key, value) VALUES ($1, $2::jsonb)',
      ['about', JSON.stringify(DEFAULT_ABOUT)]
    );
  }
  if (!existingKeys.has('skills')) {
    await db.query(
      'INSERT INTO portfolio_settings (key, value) VALUES ($1, $2::jsonb)',
      ['skills', JSON.stringify(DEFAULT_SKILLS)]
    );
  }

  // Seed projects if empty
  const projCount = await db.query('SELECT COUNT(*)::int AS count FROM projects');
  if (projCount.rows[0].count === 0) {
    for (const p of DEFAULT_PROJECTS) {
      await db.query(
        `INSERT INTO projects (
          id, title, subtitle, category, featured, tagline, image, technologies,
          github_url, live_url, short_description, overview, problem, solution,
          role, role_details, key_features, created_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10,$11,$12,$13,$14,$15,$16,$17::jsonb,$18)`,
        [
          p.id,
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
          p.createdAt || new Date().toISOString(),
        ]
      );
    }
  }

  // Seed certificates if empty
  const certCount = await db.query('SELECT COUNT(*)::int AS count FROM certificates');
  if (certCount.rows[0].count === 0) {
    for (const c of DEFAULT_CERTIFICATES) {
      await db.query(
        `INSERT INTO certificates (id, title, issuer, date, credential_url, description)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [c.id, c.title, c.issuer, c.date || '', c.credentialUrl || '', c.description || '']
      );
    }
  }

  // Seed awards if empty
  const awardCount = await db.query('SELECT COUNT(*)::int AS count FROM awards');
  if (awardCount.rows[0].count === 0) {
    for (const a of DEFAULT_AWARDS) {
      await db.query(
        `INSERT INTO awards (id, title, organization, date, description)
         VALUES ($1,$2,$3,$4,$5)`,
        [a.id, a.title, a.organization, a.date || '', a.description || '']
      );
    }
  }

  console.log('✅ Connected to Neon PostgreSQL & verified schema.');
  return true;
}

export function mapProjectRow(r) {
  return {
    id: r.id,
    title: r.title,
    subtitle: r.subtitle,
    category: r.category,
    featured: r.featured,
    tagline: r.tagline,
    image: r.image,
    technologies: r.technologies || [],
    githubUrl: r.github_url || '',
    liveUrl: r.live_url || '',
    shortDescription: r.short_description || '',
    overview: r.overview || '',
    problem: r.problem || '',
    solution: r.solution || '',
    role: r.role || 'Full-Stack Developer',
    roleDetails: r.role_details || '',
    keyFeatures: r.key_features || [],
    createdAt: r.created_at,
  };
}

export function mapCertificateRow(r) {
  return {
    id: r.id,
    title: r.title,
    issuer: r.issuer,
    date: r.date || '',
    credentialUrl: r.credential_url || '',
    fileData: r.file_data || '',
    fileName: r.file_name || '',
    description: r.description || '',
  };
}

export function mapAwardRow(r) {
  return {
    id: r.id,
    title: r.title,
    organization: r.organization,
    date: r.date || '',
    fileData: r.file_data || '',
    fileName: r.file_name || '',
    description: r.description || '',
  };
}
