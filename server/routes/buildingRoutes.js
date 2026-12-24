const express = require('express');
const BuildingController = require('../controllers/buildingController');
const { authenticateJWT } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const upload = require('../config/upload');

const router = express.Router();

// Public Routes
router.get('/:id', BuildingController.getById);
router.get('/:id/elevation', BuildingController.getElevation); // Interactive Building Explorer Endpoint
router.get('/:id/floors', BuildingController.getFloors);

// Staff / Admin Management Routes
router.post(
  '/',
  authenticateJWT,
  requireRole('ADMIN', 'PROPERTY_MANAGER'),
  upload.single('main_image'),
  BuildingController.create
);

router.put(
  '/:id',
  authenticateJWT,
  requireRole('ADMIN', 'PROPERTY_MANAGER'),
  upload.single('main_image'),
  BuildingController.update
);

router.delete(
  '/:id',
  authenticateJWT,
  requireRole('ADMIN', 'PROPERTY_MANAGER'),
  BuildingController.delete
);

module.exports = router;
