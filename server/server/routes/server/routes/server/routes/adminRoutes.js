
const router = require('express').Router();
const {
  getAllComplaints,
  getAllUsers,
  getAllAgents,
  assignAgent,
  getAnalytics,
} = require('../../../../../../../server/config/server/middleware/server/middleware/server/middleware/server/controllers/server/controllers/server/controllers/adminController');
const { protect, authorizeRoles } = require('../../../../../../../server/config/server/middleware/authMiddleware');

router.use(protect, authorizeRoles('ADMIN'));
router.get('/complaints', getAllComplaints);
router.get('/users', getAllUsers);
router.get('/agents', getAllAgents);
router.patch('/assign/:id', assignAgent);
router.get('/analytics', getAnalytics);

module.exports = router;
