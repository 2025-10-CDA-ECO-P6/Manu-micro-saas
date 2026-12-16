const { Router } = require('express');
const authController = require('../controllers/auth.controller');
const { validateBody } = require('../middlewares/validate');
const { loginRateLimit } = require('../middlewares/security');
const { registerSchema, loginSchema } = require('../validators/auth.schemas');

const router = Router();

router.post('/register', validateBody(registerSchema), authController.register);
router.post('/login', loginRateLimit, validateBody(loginSchema), authController.login);

module.exports = router;
