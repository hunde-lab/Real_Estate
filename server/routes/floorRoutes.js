const express = require('express');
const FloorController = require('../controllers/floorController');
const { authenticateJWT } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

const router = express.Router();

// Public Routes
router.get('/:id', FloorController.getById);
router.get('/:id/units', FloorController.getUnits); // Floor Explorer

// Staff / Admin Management Routes
router.post(
  '/',
  authenticateJWT,
  requireRole('ADMIN', 'PROPERTY_MANAGER'),
  FloorController.create
);

router.put(
  '/:id',
  authenticateJWT,
  requireRole('ADMIN', 'PROPERTY_MANAGER'),
  FloorController.update
);

router.delete(
  '/:id',
  authenticateJWT,
  requireRole('ADMIN', 'PROPERTY_MANAGER'),
  FloorController.delete
);

module.exports = router;
