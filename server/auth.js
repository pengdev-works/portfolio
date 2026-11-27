import crypto from 'node:crypto';

export const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
const JWT_SECRET = process.env.JWT_SECRET || 'portfolio-neon-admin-secret-2026';

function b64Encode(str) {
  return Buffer.from(str).toString('base64url');
}

function b64Decode(str) {
  return Buffer.from(str, 'base64url').toString('utf-8');
}

export function generateToken(username) {
  const header = b64Encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = b64Encode(
    JSON.stringify({
      username,
      role: 'admin',
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60,
    })
  );
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${payload}`).digest('base64url');
  return `${header}.${payload}.${sig}`;
}

export function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, payload, sig] = parts;
  const expected = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${payload}`).digest('base64url');
  if (sig !== expected) return null;

  try {
    const decoded = JSON.parse(b64Decode(payload));
    if (decoded.exp && Math.floor(Date.now() / 1000) > decoded.exp) return null;
    return decoded;
  } catch {
    return null;
  }
}

export function requireAdmin(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
  const user = verifyToken(auth.slice(7));
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
  req.user = user;
  next();
}
