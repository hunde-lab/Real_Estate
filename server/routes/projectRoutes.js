const express = require('express');
const ProjectController = require('../controllers/projectController');
const BuildingController = require('../controllers/buildingController');
const { authenticateJWT } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const upload = require('../config/upload');

const router = express.Router();

// Public Routes
router.get('/', ProjectController.getAll);
router.get('/:id', ProjectController.getById);
router.get('/:projectId/buildings', BuildingController.getByProject);

// Staff / Admin Management Routes
router.post(
  '/',
  authenticateJWT,
  requireRole('ADMIN', 'PROPERTY_MANAGER'),
  upload.single('main_image'),
  ProjectController.create
);

router.put(
  '/:id',
  authenticateJWT,
  requireRole('ADMIN', 'PROPERTY_MANAGER'),
  upload.single('main_image'),
  ProjectController.update
);

router.delete(
  '/:id',
  authenticateJWT,
  requireRole('ADMIN'),
  ProjectController.delete
);

router.post(
  '/:id/images',
  authenticateJWT,
  requireRole('ADMIN', 'PROPERTY_MANAGER'),
  upload.single('image'),
  ProjectController.uploadImage
);

module.exports = router;
