const express = require('express');
const PropertyController = require('../controllers/propertyController');
const { authenticateJWT } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const upload = require('../config/upload');

const router = express.Router();

// Public Routes
router.get('/', PropertyController.search);
router.get('/:id', PropertyController.getById);

// Staff / Admin Management Routes
router.post(
  '/',
  authenticateJWT,
  requireRole('ADMIN', 'PROPERTY_MANAGER'),
  upload.fields([
    { name: 'main_image', maxCount: 1 },
    { name: 'floor_plan', maxCount: 1 }
  ]),
  PropertyController.create
);

router.put(
  '/:id',
  authenticateJWT,
  requireRole('ADMIN', 'PROPERTY_MANAGER'),
  upload.fields([
    { name: 'main_image', maxCount: 1 },
    { name: 'floor_plan', maxCount: 1 }
  ]),
  PropertyController.update
);

router.delete(
  '/:id',
  authenticateJWT,
  requireRole('ADMIN'),
  PropertyController.delete
);

router.post(
  '/:id/images',
  authenticateJWT,
  requireRole('ADMIN', 'PROPERTY_MANAGER'),
  upload.single('image'),
  PropertyController.uploadImage
);

router.put(
  '/:id/images/:imageId/primary',
  authenticateJWT,
  requireRole('ADMIN', 'PROPERTY_MANAGER'),
  PropertyController.setPrimaryImage
);

router.delete(
  '/:id/images/:imageId',
  authenticateJWT,
  requireRole('ADMIN', 'PROPERTY_MANAGER'),
  PropertyController.deleteImage
);

module.exports = router;
