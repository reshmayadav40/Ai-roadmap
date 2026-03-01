import logger from '../utils/logger.js';

const errorMiddleware = (err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  
  logger.error(`${req.method} ${req.url} - ${err.message}`, {
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    body: req.body,
    params: req.params,
    query: req.query
  });

  res.status(statusCode).json({
    message: err.message || 'Internal Server Error',
    stack: process.env.NODE_ENV === 'production' ? null : err.stack
  });
};

export default errorMiddleware;
