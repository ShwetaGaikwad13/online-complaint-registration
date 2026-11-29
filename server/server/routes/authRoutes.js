const router = require('express').Router();
const { register, login, logout, getProfile } = require('../../config/server/middleware/server/middleware/server/middleware/server/controllers/authController');
const { protect } = require('../../../server/config/server/middleware/authMiddleware');
const validate = require('../../../server/config/server/middleware/server/middleware/validateMiddleware');
const { registerRules, loginRules } = require('../../../server/config/server/middleware/server/middleware/server/middleware/server/validators/rules');

router.post('/register', registerRules, validate, register);
router.post('/login', loginRules, validate, login);
router.post('/logout', protect, logout);
router.get('/me', protect, getProfile);

module.exports = router;
