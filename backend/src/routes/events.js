import express from 'express';
import { body } from 'express-validator';
import {
  getAllEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  getMyEvents
} from '../controllers/eventController.js';
import authMiddleware, { isOrganizer } from '../middlewares/auth.js';
import { upload } from '../middlewares/upload.js';

const router = express.Router();

// Validações
const eventValidation = [
  body('title').trim().notEmpty().withMessage('Título é obrigatório'),
  body('description').trim().notEmpty().withMessage('Descrição é obrigatória'),
  body('date').isDate().withMessage('Data inválida'),
  body('time').trim().notEmpty().withMessage('Horário é obrigatório'),
  body('location').trim().notEmpty().withMessage('Local é obrigatório'),
  body('type').isIn(['Palestra', 'Workshop', 'Grupo de Estudo', 'Outro']).withMessage('Tipo inválido'),
  body('total_slots').optional().isInt({ min: 1 }).withMessage('Total de vagas deve ser maior que 0')
];

// Rotas públicas
router.get('/', getAllEvents);

// Rotas protegidas (organizador) - IMPORTANTE: rotas específicas antes de rotas com parâmetros
router.get('/my-events', authMiddleware, isOrganizer, getMyEvents);
router.post('/', authMiddleware, isOrganizer, upload.single('image'), eventValidation, createEvent);
router.put('/:id', authMiddleware, isOrganizer, updateEvent);
router.delete('/:id', authMiddleware, isOrganizer, deleteEvent);

// Rota com parâmetro por último
router.get('/:id', getEventById);

export default router;
