const express = require('express');
const router = express.Router();
const itemController = require('../controllers/itemController');
const authRoutes = require('./authRoutes');

// Health and monitoring check
router.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'FindIt Hub Full-Stack API',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'production'
  });
});

// Authentication Routes (/api/auth/*)
router.use('/auth', authRoutes);

// Item & Claims REST API Endpoints (/api/*)
router.get('/items', itemController.getAllItems);
router.get('/stats', itemController.getStats);
router.post('/items', itemController.createItem);
router.patch('/items/:id/status', itemController.updateItemStatus);
router.post('/items/:id/claim', itemController.submitClaim);
router.delete('/items/:id', itemController.deleteItem);
router.post('/reset', itemController.resetDB);

// 404 handler for unrecognized API sub-routes
router.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint '${req.method} ${req.originalUrl}' not found.`
  });
});

module.exports = router;
