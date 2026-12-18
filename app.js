// app.js — entry point: server setup, middleware, routes, error handling
const express = require('express');
const logger = require('./middleware/logger');
const profileRoutes = require('./routes/profileRoutes');

const app = express();
const PORT = 3000;

// Custom middleware: log every request (first, so even bad requests are logged)
app.use(logger);

// Parse JSON request bodies into req.body
app.use(express.json());

// Modular routes: everything under /api/profiles goes to profileRoutes
app.use('/api/profiles', profileRoutes);

// 404 — unknown routes (runs only if no route above matched)
app.use((req, res, next) => {
  const err = new Error(`Route ${req.method} ${req.originalUrl} not found`);
  err.status = 404;
  next(err);
});

// Centralized error-handling middleware (4 arguments)
app.use((err, req, res, next) => {
  // Malformed JSON body (thrown by express.json())
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ status: 400, message: 'Malformed JSON in request body' });
  }

  const status = err.status || 500;

  if (status === 500) {
    console.error(err.stack);
  }

  res.status(status).json({
    status,
    message: status === 500 ? 'Internal Server Error' : err.message,
    ...(err.details && { errors: err.details }),
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
