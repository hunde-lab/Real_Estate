const ApiResponse = require('../utils/apiResponse');

function notFoundHandler(req, res, next) {
  return ApiResponse.error(res, `Route not found: ${req.method} ${req.originalUrl}`, 404);
}

function errorHandler(err, req, res, next) {
  console.error(`[Error] ${req.method} ${req.originalUrl}:`, err);

  // Multer error handling
  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return ApiResponse.error(res, 'File size exceeds maximum allowed limit (5MB)', 400);
    }
    return ApiResponse.error(res, `File upload error: ${err.message}`, 400);
  }

  // Token errors
  if (err.name === 'JsonWebTokenError') {
    return ApiResponse.error(res, 'Invalid authentication token', 401);
  }
  if (err.name === 'TokenExpiredError') {
    return ApiResponse.error(res, 'Authentication token has expired', 401);
  }

  const statusCode = err.statusCode || err.status || 500;
  const message = process.env.NODE_ENV === 'production' && statusCode === 500
    ? 'An unexpected internal server error occurred'
    : (err.message || 'Internal server error');

  return ApiResponse.error(res, message, statusCode);
}

module.exports = {
  notFoundHandler,
  errorHandler
};
