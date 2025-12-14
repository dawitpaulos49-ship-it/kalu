import jwt from 'jsonwebtoken';

export const authenticate = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: { message: 'Authentication required', status: 401 } });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: { message: 'Invalid or expired token', status: 401 } });
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: { message: 'Authentication required', status: 401 } });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: { message: 'Insufficient permissions', status: 403 } });
    }

    next();
  };
};

// Specific role checks
export const isAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: { message: 'Authentication required', status: 401 } });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: { message: 'Administrator access required', status: 403 } });
  }

  next();
};

export const isMentor = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: { message: 'Authentication required', status: 401 } });
  }

  if (req.user.role !== 'mentor' && req.user.role !== 'admin') {
    return res.status(403).json({ error: { message: 'Mentor or administrator access required', status: 403 } });
  }

  next();
};

export const isMember = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: { message: 'Authentication required', status: 401 } });
  }

  if (req.user.role !== 'member' && req.user.role !== 'mentor' && req.user.role !== 'admin') {
    return res.status(403).json({ error: { message: 'Member access required', status: 403 } });
  }

  next();
};