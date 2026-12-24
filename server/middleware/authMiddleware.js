const { verifyToken } = require('../config/jwt');
const UserModel = require('../models/UserModel');
const ApiResponse = require('../utils/apiResponse');

async function authenticateJWT(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return ApiResponse.error(res, 'Authentication required. No token provided.', 401);
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = verifyToken(token);
    const user = await UserModel.findById(decoded.id);

    if (!user) {
      return ApiResponse.error(res, 'User account no longer exists', 401);
    }

    if (user.status !== 'ACTIVE') {
      return ApiResponse.error(res, 'Account is inactive. Please contact support.', 403);
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return ApiResponse.error(res, 'Session expired. Please log in again.', 401);
    }
    return ApiResponse.error(res, 'Invalid authentication token', 401);
  }
}

// Optional Auth (for routes where public access is permitted, but personalized data is attached if logged in)
async function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    req.user = null;
    return next();
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = verifyToken(token);
    const user = await UserModel.findById(decoded.id);
    if (user && user.status === 'ACTIVE') {
      req.user = user;
    } else {
      req.user = null;
    }
  } catch (err) {
    req.user = null;
  }
  next();
}

module.exports = {
  authenticateJWT,
  optionalAuth
};
