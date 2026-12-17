const { Router } = require('express');
const authController = require('../controllers/auth.controller');
const { validateBody } = require('../middlewares/validate');
const { authenticate } = require('../middlewares/auth');
const { loginRateLimit } = require('../middlewares/security');
const {
  registerSchema,
  loginSchema,
  refreshSchema,
  logoutSchema,
} = require('../validators/auth.schemas');

const router = Router();

router.post('/register', validateBody(registerSchema), authController.register);
router.post('/login', loginRateLimit, validateBody(loginSchema), authController.login);
router.post('/refresh', validateBody(refreshSchema), authController.refresh);
router.post('/logout', validateBody(logoutSchema), authController.logout);
router.get('/me', authenticate, authController.me);

module.exports = router;
