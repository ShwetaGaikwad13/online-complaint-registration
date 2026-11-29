const router = require('express').Router();
const { submitFeedback } = require('../../../../../../../../../server/config/server/middleware/server/middleware/server/middleware/server/controllers/server/controllers/server/controllers/server/controllers/feedbackController');
const { protect, authorizeRoles } = require('../../../../../../../../../server/config/server/middleware/authMiddleware');
const validate = require('../../../../../../../../../server/config/server/middleware/server/middleware/validateMiddleware');
const { feedbackRules } = require('../../../../../../../../../server/config/server/middleware/server/middleware/server/middleware/server/validators/rules');

router.post('/:complaintId', protect, authorizeRoles('USER'), feedbackRules, validate, submitFeedback);

module.exports = router;
