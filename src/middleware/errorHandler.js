/**
 * errorHandler middleware
 * Centralized error handling — catches errors forwarded via next(err).
 *
 * @param {Error}   err
 * @param {import('express').Request}  req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
const errorHandler = (err, req, res, next) => {
  const statusCode = err.status || 500;

  console.error(`[${new Date().toISOString()}] ERROR ${statusCode}: ${err.message}`);

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
