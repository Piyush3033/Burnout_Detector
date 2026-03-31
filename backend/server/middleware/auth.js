import { verifyToken } from '../config/jwt.js';
import User from '../models/User.js';

export const authMiddleware = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.startsWith('Bearer ') 
      ? authHeader.substring(7) 
      : null;

    if (!token) {
      return res.status(401).json({ 
        error: 'No authentication token provided',
        code: 'NO_TOKEN'
      });
    }

    // Verify token
    const decoded = verifyToken(token);
    if (!decoded) {
      return res.status(401).json({ 
        error: 'Invalid or expired token',
        code: 'INVALID_TOKEN'
      });
    }

    // Get user from database
    const user = await User.findById(decoded.userId);
    if (!user || !user.active) {
      return res.status(401).json({ 
        error: 'User not found or inactive',
        code: 'USER_NOT_FOUND'
      });
    }

    // Attach user to request
    req.user = user;
    req.userId = user._id;
    next();
  } catch (error) {
    console.error('[AUTH ERROR]', error.message);
    res.status(500).json({ error: 'Authentication failed' });
  }
};

export const adminMiddleware = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ 
      error: 'Admin access required',
      code: 'FORBIDDEN'
    });
  }
  next();
};

export const managerMiddleware = (req, res, next) => {
  if (!req.user || !['manager', 'admin'].includes(req.user.role)) {
    return res.status(403).json({ 
      error: 'Manager access required',
      code: 'FORBIDDEN'
    });
  }
  next();
};

export const ownerOrAdminMiddleware = (req, res, next) => {
  const targetUserId = req.params.userId || req.body.userId;
  
  if (!req.user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  
  const isOwner = req.user._id.toString() === targetUserId;
  const isAdmin = req.user.role === 'admin';
  
  if (!isOwner && !isAdmin) {
    return res.status(403).json({ 
      error: 'Access denied',
      code: 'FORBIDDEN'
    });
  }
  
  next();
};
