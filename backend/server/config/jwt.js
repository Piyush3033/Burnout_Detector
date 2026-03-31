import dotenv from 'dotenv';

dotenv.config();

export const jwtConfig = {
  secret: process.env.JWT_SECRET || 'your_super_secret_key_64_chars_minimum_change_in_production',
  expiry: process.env.JWT_EXPIRY || '7d',
  refreshExpiry: '30d',
  algorithm: 'HS256',
  issuer: 'burnout-detector',
  audience: 'burnout-detector-users'
};

export const generateToken = (payload) => {
  const jwt = require('jsonwebtoken');
  return jwt.sign(payload, jwtConfig.secret, {
    expiresIn: jwtConfig.expiry,
    algorithm: jwtConfig.algorithm,
    issuer: jwtConfig.issuer,
    audience: jwtConfig.audience
  });
};

export const verifyToken = (token) => {
  const jwt = require('jsonwebtoken');
  try {
    return jwt.verify(token, jwtConfig.secret, {
      algorithm: jwtConfig.algorithm,
      issuer: jwtConfig.issuer,
      audience: jwtConfig.audience
    });
  } catch (error) {
    console.error('[JWT ERROR]', error.message);
    return null;
  }
};

export const decodeToken = (token) => {
  const jwt = require('jsonwebtoken');
  return jwt.decode(token);
};
