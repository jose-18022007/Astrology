/**
 * Express Server for Astro PDF Generator
 * Main application entry point
 * Requirements: 9.5, 10.1, 10.2, 10.3, 10.4, 10.5, 12.1
 */

const express = require('express');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

/**
 * Validate required environment variables
 * Requirements: 9.5, 10.5
 */
function validateEnvironmentVariables() {
  const required = ['VEDIC_API_KEY', 'LOGO_PATH'];
  const missing = [];

  for (const varName of required) {
    if (!process.env[varName]) {
      missing.push(varName);
    }
  }

  if (missing.length > 0) {
    console.error(`ERROR: Missing required environment variables: ${missing.join(', ')}`);
    console.error('Please set these variables in your .env file');
    process.exit(1);
  }
}

/**
 * Create and configure Express app
 */
function createApp() {
  // Initialize Express app
  const app = express();

  /**
   * Configure middleware
   */

  // Body parser middleware for JSON
  // Requirements: 12.1
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // CORS middleware
  // Requirements: 12.1
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
    
    // Handle preflight requests
    if (req.method === 'OPTIONS') {
      return res.sendStatus(200);
    }
    
    next();
  });

  // Serve static files from public/ directory
  // Requirements: 12.1
  app.use(express.static(path.join(__dirname, 'public')));

  /**
   * Mount routes
   */

  // Mount astroRoutes on /api path
  // Requirements: 12.1, 12.2
  const astroRoutes = require('./routes/astroRoutes');
  app.use('/api', astroRoutes);

  /**
   * Global error handling middleware
   * Requirements: 9.1, 12.1
   */
  app.use((err, req, res, next) => {
    console.error('ERROR:', err.message);
    console.error('Stack:', err.stack);
    
    // Determine status code
    const statusCode = err.statusCode || 500;
    
    // Send error response
    res.status(statusCode).json({
      error: true,
      message: err.message || 'Internal server error',
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
  });

  return app;
}

// Only start server if not in test environment
if (process.env.NODE_ENV !== 'test') {
  // Validate environment variables before starting server
  validateEnvironmentVariables();

  const app = createApp();

  // Get PORT from environment with default value of 3000
  // Requirements: 10.1, 10.3
  const PORT = process.env.PORT || 3000;

  /**
   * Start server
   * Requirements: 10.3
   */
  app.listen(PORT, () => {
    console.log('='.repeat(50));
    console.log('Astro PDF Generator Server');
    console.log('='.repeat(50));
    console.log(`Server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`API Key configured: ${process.env.VEDIC_API_KEY ? 'Yes' : 'No'}`);
    console.log(`Logo path: ${process.env.LOGO_PATH}`);
    console.log('='.repeat(50));
    console.log(`Access the application at: http://localhost:${PORT}`);
    console.log('='.repeat(50));
  });
}

module.exports = { createApp, validateEnvironmentVariables };
