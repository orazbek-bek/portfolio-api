// middleware/logger.js — logs method, URL, status code and response time
function logger(req, res, next) {
  const start = Date.now();

  // 'finish' fires after the response has been sent
  res.on('finish', () => {
    const ms = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} - ${ms}ms`);
  });

  next();
}

module.exports = logger;
