import express from 'express';
import { body } from 'express-validator';
import {
  getMyRegistrations,
  registerToEvent,
  cancelRegistration,
  getEventParticipants
} from '../controllers/registrationController.js';
import authMiddleware from '../middlewares/auth.js';

const router = express.Router();

// Validações
const registrationValidation = [
  body('event_id').isInt().withMessage('ID do evento inválido')
];

// Todas as rotas são protegidas
router.get('/my', authMiddleware, getMyRegistrations);
router.post('/', authMiddleware, registrationValidation, registerToEvent);
router.delete('/:id', authMiddleware, cancelRegistration);
router.get('/event/:eventId/participants', authMiddleware, getEventParticipants);

export default router;
