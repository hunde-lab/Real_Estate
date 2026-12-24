const express = require('express');
const SettingsController = require('../controllers/settingsController');
const { authenticateJWT } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

const router = express.Router();

// Public endpoint so frontend can retrieve currency and company contact info
router.get('/', SettingsController.getSettings);

// Admin-only update endpoint
router.put('/', authenticateJWT, requireRole('ADMIN'), SettingsController.updateSettings);

module.exports = router;
