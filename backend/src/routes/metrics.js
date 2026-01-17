import express from 'express';
import { getOrganizerMetrics } from '../controllers/metricsController.js';
import authMiddleware, { isOrganizer } from '../middlewares/auth.js';

const router = express.Router();

// Rota protegida (apenas organizador)
router.get('/organizer', authMiddleware, isOrganizer, getOrganizerMetrics);

export default router;
