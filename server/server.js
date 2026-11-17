const express = require('express');
const cors = require('cors');
const path = require('path');
const apiRoutes = require('./routes/apiRoutes');

const app = express();
const DEFAULT_PORT = parseInt(process.env.PORT, 10) || 5000;

// Security & Resilience Headers Middleware
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  next();
});

// Cross-Origin Resource Sharing
app.use(cors());

// Request Body Parsers with Safe Size Limits
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Safe JSON parser error boundary
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Malformed JSON payload received.'
    });
  }
  next(err);
});

// API Routes
app.use('/api', apiRoutes);

// Serve Frontend Static Files
const publicPath = path.join(__dirname, '../public');
app.use(express.static(publicPath, {
  maxAge: '1h',
  etag: true
}));

// SPA Catch-all Fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(publicPath, 'index.html'));
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Server Unhandled Error]', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'An unexpected internal server error occurred.'
  });
});

// Resilient Server Startup with Automatic Port Re-binding on EADDRINUSE
function startServer(port, maxAttempts = 10) {
  let currentPort = port;
  let attempts = 0;

  function tryListen() {
    const server = app.listen(currentPort, () => {
      console.log(`====================================================`);
      console.log(`🚀 Lost & Found Full-Stack Server Ready & Resilient!`);
      console.log(`🌐 Web Portal URL: http://localhost:${currentPort}`);
      console.log(`📡 API Health:     http://localhost:${currentPort}/api/health`);
      console.log(`📋 API Items:      http://localhost:${currentPort}/api/items`);
      console.log(`====================================================`);
    });

    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        attempts++;
        if (attempts <= maxAttempts) {
          console.warn(`[Port Alert] Port ${currentPort} is currently in use. Automatically trying port ${currentPort + 1}...`);
          currentPort++;
          setTimeout(tryListen, 250);
        } else {
          console.error(`[Fatal Error] Unable to find an open port after ${maxAttempts} attempts starting from port ${port}.`);
          process.exit(1);
        }
      } else {
        console.error('[Server Fatal Error]', err);
        process.exit(1);
      }
    });

    // Graceful Shutdown Handlers
    const shutdown = (signal) => {
      console.log(`\n[Server] Received ${signal}. Gracefully closing HTTP listener...`);
      server.close(() => {
        console.log('[Server] HTTP listener closed safely.');
        process.exit(0);
      });
      setTimeout(() => {
        console.warn('[Server] Forcing shutdown after timeout.');
        process.exit(0);
      }, 3000);
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  }

  tryListen();
}

// Global Process Exception Protection
process.on('uncaughtException', (err) => {
  console.error('[Process Uncaught Exception]', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('[Process Unhandled Rejection at]', promise, 'reason:', reason);
});

if (require.main === module) {
  startServer(DEFAULT_PORT);
}

module.exports = app;
