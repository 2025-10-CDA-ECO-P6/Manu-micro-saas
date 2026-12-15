const { Router } = require('express');
const healthRoutes = require('./health.routes');

const router = Router();

router.use('/health', healthRoutes);
// À venir : router.use('/auth', authRoutes); (KS-23)

module.exports = router;
