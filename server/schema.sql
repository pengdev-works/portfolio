-- Neon PostgreSQL Schema for Portfolio & Admin Panel
-- Run automatically on server startup, or paste into Neon SQL Editor.

CREATE TABLE IF NOT EXISTS portfolio_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT DEFAULT '',
  category TEXT DEFAULT 'Web Application',
  featured BOOLEAN DEFAULT FALSE,
  tagline TEXT DEFAULT '',
  image TEXT DEFAULT '',
  technologies JSONB DEFAULT '[]'::jsonb,
  github_url TEXT DEFAULT '',
  live_url TEXT DEFAULT '',
  short_description TEXT DEFAULT '',
  overview TEXT DEFAULT '',
  problem TEXT DEFAULT '',
  solution TEXT DEFAULT '',
  role TEXT DEFAULT 'Full-Stack Developer',
  role_details TEXT DEFAULT '',
  key_features JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS certificates (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  issuer TEXT NOT NULL,
  date TEXT DEFAULT '',
  credential_url TEXT DEFAULT '',
  file_data TEXT DEFAULT '',
  file_name TEXT DEFAULT '',
  description TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS awards (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  organization TEXT NOT NULL,
  date TEXT DEFAULT '',
  file_data TEXT DEFAULT '',
  file_name TEXT DEFAULT '',
  description TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
