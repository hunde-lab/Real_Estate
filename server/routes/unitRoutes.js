const express = require('express');
const UnitController = require('../controllers/unitController');
const { authenticateJWT } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const upload = require('../config/upload');

const router = express.Router();

// Public Routes
router.get('/', UnitController.search);
router.get('/:id', UnitController.getById);

// Staff / Admin Management Routes
router.post(
  '/',
  authenticateJWT,
  requireRole('ADMIN', 'PROPERTY_MANAGER'),
  upload.single('floor_plan'),
  UnitController.create
);

router.put(
  '/:id',
  authenticateJWT,
  requireRole('ADMIN', 'PROPERTY_MANAGER'),
  upload.single('floor_plan'),
  UnitController.update
);

router.delete(
  '/:id',
  authenticateJWT,
  requireRole('ADMIN', 'PROPERTY_MANAGER'),
  UnitController.delete
);

// Unit Images
router.post(
  '/:id/images',
  authenticateJWT,
  requireRole('ADMIN', 'PROPERTY_MANAGER'),
  upload.single('image'),
  UnitController.uploadImage
);

router.put(
  '/:id/images/:imageId/primary',
  authenticateJWT,
  requireRole('ADMIN', 'PROPERTY_MANAGER'),
  UnitController.setPrimaryImage
);

router.delete(
  '/:id/images/:imageId',
  authenticateJWT,
  requireRole('ADMIN', 'PROPERTY_MANAGER'),
  UnitController.deleteImage
);

module.exports = router;
