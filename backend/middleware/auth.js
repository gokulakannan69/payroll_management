const { verifyToken } = require('../utils/jwt');

function authMiddleware(req, res, next) {
  console.log('Auth Middleware: Incoming request', req.method, req.originalUrl);
  console.log('Headers:', req.headers);

  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer token
  console.log('Token to verify:', token);

  if (!token) return res.status(401).json({ error: 'Missing token' });

  const payload = verifyToken(token);
  console.log('Verified payload:', payload);

  if (!payload) return res.status(401).json({ error: 'Invalid or expired token' });

  req.user = payload; // attach user info (e.g., id, role)
  next();
}

function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(403).json({ error: 'Forbidden: No role assigned' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
    }
    next();
  };
}

module.exports = { authMiddleware, authorizeRoles };
