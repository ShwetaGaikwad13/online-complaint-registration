const router = require('express').Router();
const {
  createComplaint,
  getAllComplaints,
  getMyComplaints,
  getAssignedComplaints,
  getComplaintById,
  updateComplaintStatus,
  deleteComplaint,
  addMessage,
} = require('../../../../../server/config/server/middleware/server/middleware/server/middleware/server/controllers/server/controllers/complaintController');
const { protect, authorizeRoles } = require('../../../../../server/config/server/middleware/authMiddleware');
const validate = require('../../../../../server/config/server/middleware/server/middleware/validateMiddleware');
const { complaintRules } = require('../../../../../server/config/server/middleware/server/middleware/server/middleware/server/validators/rules');

router.get('/', getAllComplaints);
router.post('/', complaintRules, validate, createComplaint);
router.get('/my', protect, authorizeRoles('USER'), getMyComplaints);
router.get('/assigned', protect, authorizeRoles('AGENT'), getAssignedComplaints);
router.get('/:id', protect, getComplaintById);
router.patch('/:id/status', protect, authorizeRoles('AGENT', 'ADMIN'), updateComplaintStatus);
router.delete('/:id', protect, authorizeRoles('USER', 'ADMIN'), deleteComplaint);
router.post('/:id/messages', protect, addMessage);

module.exports = router;
