import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';

// Development fallback: a random key per process when JWT_SECRET is not supplied.
// In production the key must come from the platform secret store.
const SECRET = process.env.JWT_SECRET || crypto.randomBytes(48).toString('hex');

export function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, SECRET, { expiresIn: '12h' });
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return res.status(401).json({ error: 'Authentication required' });
  try {
    const payload = jwt.verify(token, SECRET);
    if (payload.role !== 'admin') return res.status(403).json({ error: 'Insufficient permissions' });
    req.user = payload;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }
}
