import { projectsData as defaultProjects } from '../data/projects';
import { skillsData as defaultSkills } from '../data/skills';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
let isServerDbConnected = false;

const STORAGE_KEYS = {
  PROFILE: 'portfolio_data_profile',
  ABOUT: 'portfolio_data_about',
  PROJECTS: 'portfolio_data_projects',
  SKILLS: 'portfolio_data_skills',
  CERTIFICATES: 'portfolio_data_certificates',
  AWARDS: 'portfolio_data_awards',
  MESSAGES: 'portfolio_data_messages',
  TOKEN: 'portfolio_admin_token',
};

export const DEFAULT_PROFILE = {
  fullName: 'Jhon Christopher Paragas',
  shortName: 'Jhon Christopher',
  handle: '@pengzzz',
  role: 'Full-Stack Developer & System Builder',
  availabilityText: 'Available for projects • La Paz, Abra, PH',
  location: 'Poblacion, La Paz, Abra, Philippines',
  email: 'topelparagas@gmail.com',
  phone: '09668579216',
  website: 'pengzzzz.site',
  heroHeadlinePrefix: 'Building digital experiences that',
  heroHeadlineHighlight: 'solve real problems.',
  heroDescription:
    "I'm Jhon Christopher Paragas, a full-stack developer building modern web applications, integrated tourism platforms (ABRAVENTURE), and practical digital solutions.",
  coreStack: ['React', 'Node.js', 'Express', 'PostgreSQL', 'Tailwind CSS', 'Vercel'],
};

export const DEFAULT_ABOUT = {
  sectionHeadlinePrefix: 'Turning complex requirements into',
  sectionHeadlineHighlight: 'functional software.',
  sectionSubtitle:
    'Full-stack developer focused on building reliable, scalable web applications and practical management systems.',
  leadParagraph:
    "I'm Jhon Christopher Paragas, a Filipino student full-stack developer with a passion for engineering integrated web applications, custom management systems, and practical digital solutions.",
  paragraph2:
    'My craft sits at the intersection of robust software architecture and intuitive frontend design. Rather than creating static landing pages, I focus on full-stack application development—connecting responsive React interfaces with Node.js/Express REST APIs, authentication pipelines, and optimized PostgreSQL/MySQL relational databases.',
  paragraph3:
    'My development journey spans a continuous progression: from mastering programming fundamentals and web applications in 2024, to engineering complex management systems with automated logic in 2025, and focusing on full-stack architecture, cloud databases, deployment, and capstone platforms like ABRAVENTURE in 2026.',
  quote:
    'I enjoy turning ideas into functional systems. From tourism platforms like ABRAVENTURE to management systems, I focus on building applications that are useful, scalable, and easy to use.',
  stats: [
    { label: 'Projects & Systems', value: 10, suffix: '+', subtext: 'Web & Integrated Platforms' },
    { label: 'Technologies', value: 15, suffix: '+', subtext: 'React, Node, DBs & Tooling' },
    { label: 'Years Coding', value: 3, suffix: '+', subtext: 'Engineering Journey (2024–2026)' },
    { label: 'Systems Architected', value: 5, suffix: '+', subtext: 'Databases & Logic Engines' },
  ],
};

export const DEFAULT_CERTIFICATES = [
  {
    id: 'cert-ecs',
    title: 'Amazon ECS Fundamentals',
    issuer: 'Amazon Web Services (AWS)',
    date: '2025',
    credentialUrl: '',
    description: 'Container orchestration, task definitions, clusters, and scalable service deployment on Amazon ECS.',
  },
  {
    id: 'cert-s3-start',
    title: 'Amazon S3 Getting Started',
    issuer: 'Amazon Web Services (AWS)',
    date: '2025',
    credentialUrl: '',
    description: 'Object storage fundamentals, bucket security policies, lifecycle management, and static asset hosting.',
  },
  {
    id: 'cert-ec2',
    title: 'Introduction to Amazon EC2',
    issuer: 'Amazon Web Services (AWS)',
    date: '2025',
    credentialUrl: '',
    description: 'Elastic cloud compute instances, security groups, key pairs, and virtual server provisioning.',
  },
  {
    id: 'cert-s3-intro',
    title: 'Introduction to Amazon Simple Storage Service (S3)',
    issuer: 'Amazon Web Services (AWS)',
    date: '2025',
    credentialUrl: '',
    description: 'Core cloud storage architecture, durability, versioning, and programmatic access patterns.',
  },
];

export const DEFAULT_AWARDS = [
  {
    id: 'award-abraventure',
    title: 'Capstone System Recognition — ABRAVENTURE',
    organization: 'University of Abra — BSIT Department',
    date: '2026',
    description: 'Engineered an integrated province-wide tourism discovery and homestay management platform for the Province of Abra.',
  },
];

function readItem(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event('portfolio-store-updated'));
  } catch {}
}

export function getPortfolioState() {
  return {
    profile: readItem(STORAGE_KEYS.PROFILE, DEFAULT_PROFILE),
    about: readItem(STORAGE_KEYS.ABOUT, DEFAULT_ABOUT),
    projects: readItem(STORAGE_KEYS.PROJECTS, defaultProjects),
    skills: readItem(STORAGE_KEYS.SKILLS, defaultSkills),
    certificates: readItem(STORAGE_KEYS.CERTIFICATES, DEFAULT_CERTIFICATES),
    awards: readItem(STORAGE_KEYS.AWARDS, DEFAULT_AWARDS),
    messages: readItem(STORAGE_KEYS.MESSAGES, []),
  };
}

function getAuthHeaders() {
  const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// ── Fetch Public Portfolio from Neon PostgreSQL API ──
export async function fetchPortfolioFromServer() {
  try {
    const res = await fetch(`${API_BASE}/api/portfolio`);
    if (!res.ok) {
      isServerDbConnected = false;
      return { connected: false, data: getPortfolioState() };
    }
    const json = await res.json();
    if (json.success && json.data) {
      isServerDbConnected = true;
      writeItem(STORAGE_KEYS.PROFILE, json.data.profile);
      writeItem(STORAGE_KEYS.ABOUT, json.data.about);
      writeItem(STORAGE_KEYS.PROJECTS, json.data.projects);
      writeItem(STORAGE_KEYS.SKILLS, json.data.skills);
      writeItem(STORAGE_KEYS.CERTIFICATES, json.data.certificates);
      writeItem(STORAGE_KEYS.AWARDS, json.data.awards);
      return { connected: true, data: { ...json.data, messages: readItem(STORAGE_KEYS.MESSAGES, []) } };
    }
  } catch {}
  isServerDbConnected = false;
  return { connected: false, data: getPortfolioState() };
}

export async function checkServerHealth() {
  try {
    const res = await fetch(`${API_BASE}/api/health`);
    if (!res.ok) {
      isServerDbConnected = false;
      return { ok: false, database: 'offline' };
    }
    const json = await res.json();
    isServerDbConnected = json?.database === 'neon-postgresql';
    return json;
  } catch {
    isServerDbConnected = false;
    return { ok: false, database: 'offline' };
  }
}

// ── Auth ──
export function isAdminLoggedIn() {
  return Boolean(localStorage.getItem(STORAGE_KEYS.TOKEN));
}

export async function loginAdmin(username, password) {
  try {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const json = await res.json();
    if (res.ok && json.success && json.token) {
      localStorage.setItem(STORAGE_KEYS.TOKEN, json.token);
      return { success: true };
    }
    return { success: false, message: json.message || 'Invalid credentials.' };
  } catch {
    // Offline fallback check
    if (username.trim() === 'admin' && password === 'admin123') {
      localStorage.setItem(STORAGE_KEYS.TOKEN, 'local-offline-token');
      return { success: true };
    }
    return { success: false, message: 'Invalid credentials.' };
  }
}

export function logoutAdmin() {
  localStorage.removeItem(STORAGE_KEYS.TOKEN);
}

async function sendAdminMutation(path, method, body) {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...getAuthHeaders(),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json.success === false) {
      if (res.status === 401) {
        return { ok: false, error: 'Session expired. Please log out and sign in again.' };
      }
      if (json.connected === false) {
        isServerDbConnected = false;
        return { ok: true, localOnly: true };
      }
      return { ok: false, error: json.message || `Server error (${res.status})` };
    }
    isServerDbConnected = true;
    return { ok: true, data: json.data };
  } catch (err) {
    return { ok: false, error: err.message || 'Network error while saving to database.' };
  }
}

// ── Profile, About, Skills ──
export async function saveProfile(profile) {
  writeItem(STORAGE_KEYS.PROFILE, profile);
  if (!isServerDbConnected) return { ok: true, localOnly: true };
  return sendAdminMutation('/api/admin/profile', 'PUT', profile);
}

export async function saveAbout(about) {
  writeItem(STORAGE_KEYS.ABOUT, about);
  if (!isServerDbConnected) return { ok: true, localOnly: true };
  return sendAdminMutation('/api/admin/about', 'PUT', about);
}

export async function saveSkills(skills) {
  writeItem(STORAGE_KEYS.SKILLS, skills);
  if (!isServerDbConnected) return { ok: true, localOnly: true };
  return sendAdminMutation('/api/admin/skills', 'PUT', skills);
}

// ── Projects CRUD ──
export async function upsertProject(project, isEdit) {
  const current = readItem(STORAGE_KEYS.PROJECTS, defaultProjects);
  const next = isEdit
    ? current.map((p) => (p.id === project.id ? project : p))
    : [project, ...current];
  writeItem(STORAGE_KEYS.PROJECTS, next);
  if (!isServerDbConnected) return { ok: true, localOnly: true };

  const path = isEdit ? `/api/admin/projects/${project.id}` : '/api/admin/projects';
  return sendAdminMutation(path, isEdit ? 'PUT' : 'POST', project);
}

export async function deleteProject(id) {
  const current = readItem(STORAGE_KEYS.PROJECTS, defaultProjects);
  writeItem(STORAGE_KEYS.PROJECTS, current.filter((p) => p.id !== id));
  if (!isServerDbConnected) return { ok: true, localOnly: true };
  return sendAdminMutation(`/api/admin/projects/${id}`, 'DELETE');
}

// ── Certificates CRUD ──
export async function upsertCertificate(cert, isEdit) {
  const current = readItem(STORAGE_KEYS.CERTIFICATES, DEFAULT_CERTIFICATES);
  const next = isEdit
    ? current.map((c) => (c.id === cert.id ? cert : c))
    : [cert, ...current];
  writeItem(STORAGE_KEYS.CERTIFICATES, next);
  if (!isServerDbConnected) return { ok: true, localOnly: true };

  const path = isEdit ? `/api/admin/certificates/${cert.id}` : '/api/admin/certificates';
  return sendAdminMutation(path, isEdit ? 'PUT' : 'POST', cert);
}

export async function deleteCertificate(id) {
  const current = readItem(STORAGE_KEYS.CERTIFICATES, DEFAULT_CERTIFICATES);
  writeItem(STORAGE_KEYS.CERTIFICATES, current.filter((c) => c.id !== id));
  if (!isServerDbConnected) return { ok: true, localOnly: true };
  return sendAdminMutation(`/api/admin/certificates/${id}`, 'DELETE');
}

// ── Awards CRUD ──
export async function upsertAward(award, isEdit) {
  const current = readItem(STORAGE_KEYS.AWARDS, DEFAULT_AWARDS);
  const next = isEdit
    ? current.map((a) => (a.id === award.id ? award : a))
    : [award, ...current];
  writeItem(STORAGE_KEYS.AWARDS, next);
  if (!isServerDbConnected) return { ok: true, localOnly: true };

  const path = isEdit ? `/api/admin/awards/${award.id}` : '/api/admin/awards';
  return sendAdminMutation(path, isEdit ? 'PUT' : 'POST', award);
}

export async function deleteAward(id) {
  const current = readItem(STORAGE_KEYS.AWARDS, DEFAULT_AWARDS);
  writeItem(STORAGE_KEYS.AWARDS, current.filter((a) => a.id !== id));
  if (!isServerDbConnected) return { ok: true, localOnly: true };
  return sendAdminMutation(`/api/admin/awards/${id}`, 'DELETE');
}

// ── Messages ──
export async function addMessage({ name, email, message }) {
  const current = readItem(STORAGE_KEYS.MESSAGES, []);
  const newMsg = {
    id: `msg-${Date.now()}`,
    name,
    email,
    message,
    createdAt: new Date().toISOString(),
    read: false,
  };
  writeItem(STORAGE_KEYS.MESSAGES, [newMsg, ...current]);

  try {
    await fetch(`${API_BASE}/api/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, message }),
    });
  } catch {}
}

export async function fetchAdminMessages() {
  try {
    const res = await fetch(`${API_BASE}/api/admin/messages`, { headers: getAuthHeaders() });
    if (res.ok) {
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        writeItem(STORAGE_KEYS.MESSAGES, json.data);
        return json.data;
      }
    }
  } catch {}
  return readItem(STORAGE_KEYS.MESSAGES, []);
}

export async function toggleMessageRead(id, nextRead) {
  const current = readItem(STORAGE_KEYS.MESSAGES, []);
  writeItem(
    STORAGE_KEYS.MESSAGES,
    current.map((m) => (m.id === id ? { ...m, read: nextRead } : m))
  );
  try {
    await fetch(`${API_BASE}/api/admin/messages/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ read: nextRead }),
    });
  } catch {}
}

export async function deleteMessage(id) {
  const current = readItem(STORAGE_KEYS.MESSAGES, []);
  writeItem(STORAGE_KEYS.MESSAGES, current.filter((m) => m.id !== id));
  try {
    await fetch(`${API_BASE}/api/admin/messages/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
  } catch {}
}

export async function resetAllPortfolioData() {
  writeItem(STORAGE_KEYS.PROFILE, DEFAULT_PROFILE);
  writeItem(STORAGE_KEYS.ABOUT, DEFAULT_ABOUT);
  writeItem(STORAGE_KEYS.PROJECTS, defaultProjects);
  writeItem(STORAGE_KEYS.SKILLS, defaultSkills);
  writeItem(STORAGE_KEYS.CERTIFICATES, DEFAULT_CERTIFICATES);
  writeItem(STORAGE_KEYS.AWARDS, DEFAULT_AWARDS);
  try {
    await fetch(`${API_BASE}/api/admin/reset`, { method: 'POST', headers: getAuthHeaders() });
  } catch {}
}
