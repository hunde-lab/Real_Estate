const express = require('express');
const AdminController = require('../controllers/adminController');
const { authenticateJWT } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authenticateJWT);

// Shared Staff / Manager / Admin routes
router.get('/agents', requireRole('PROPERTY_MANAGER', 'ADMIN', 'AGENT'), AdminController.getAgents);
router.get('/reports', requireRole('PROPERTY_MANAGER', 'ADMIN'), AdminController.getReports);

// Super Admin Only routes
router.get('/dashboard', requireRole('ADMIN'), AdminController.getDashboardStats);
router.get('/users', requireRole('ADMIN'), AdminController.getUsers);
router.post('/users', requireRole('ADMIN'), AdminController.createUser);
router.put('/users/:id/role', requireRole('ADMIN'), AdminController.updateUserRole);
router.put('/users/:id/status', requireRole('ADMIN'), AdminController.updateUserStatus);
router.get('/activity-logs', requireRole('ADMIN'), AdminController.getActivityLogs);

module.exports = router;
