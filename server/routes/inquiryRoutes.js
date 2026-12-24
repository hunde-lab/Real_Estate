const express = require('express');
const InquiryController = require('../controllers/inquiryController');
const { authenticateJWT } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authenticateJWT); // All inquiry endpoints require login

// Customer routes
router.post('/', InquiryController.create);
router.get('/my-inquiries', InquiryController.getMyInquiries);

// Staff / Agent routes
router.get('/assigned', requireRole('AGENT', 'PROPERTY_MANAGER', 'ADMIN'), InquiryController.getAssignedInquiries);
router.get('/stats', requireRole('AGENT', 'PROPERTY_MANAGER', 'ADMIN'), InquiryController.getStats);
router.get('/', requireRole('AGENT', 'PROPERTY_MANAGER', 'ADMIN'), InquiryController.getAll);
router.get('/:id', InquiryController.getById);

// Status, Notes, and Lead Claiming
router.put('/:id/claim', requireRole('AGENT', 'PROPERTY_MANAGER', 'ADMIN'), InquiryController.claimInquiry);
router.put('/:id/status', requireRole('AGENT', 'PROPERTY_MANAGER', 'ADMIN'), InquiryController.updateStatus);
router.post('/:id/notes', requireRole('AGENT', 'PROPERTY_MANAGER', 'ADMIN'), InquiryController.addNote);

// Super Admin / Property Manager assignment
router.put('/:id/assign', requireRole('PROPERTY_MANAGER', 'ADMIN'), InquiryController.assignAgent);

module.exports = router;
