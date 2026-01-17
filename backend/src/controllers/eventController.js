import { validationResult } from 'express-validator';
import pool from '../config/database.js';

// Listar todos os eventos
export const getAllEvents = async (req, res, next) => {
  try {
    const { type, status } = req.query;
    
    let query = `
      SELECT e.*, u.name as organizer_name, u.avatar as organizer_avatar
      FROM events e
      JOIN users u ON e.organizer_id = u.id
      WHERE 1=1
    `;
    const params = [];
    let paramCount = 1;

    if (type) {
      query += ` AND e.type = $${paramCount}`;
      params.push(type);
      paramCount++;
    }

    if (status) {
      query += ` AND e.status = $${paramCount}`;
      params.push(status);
      paramCount++;
    }

    query += ` ORDER BY e.date ASC, e.time ASC`;

    const result = await pool.query(query, params);
    
    const events = result.rows.map(row => ({
      ...row,
      organizerName: row.organizer_name,
      organizerAvatar: row.organizer_avatar
    }));

    res.json(events);
  } catch (error) {
    next(error);
  }
};

// Obter evento por ID
export const getEventById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT e.*, u.name as organizer_name, u.avatar as organizer_avatar
       FROM events e
       JOIN users u ON e.organizer_id = u.id
       WHERE e.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Evento não encontrado' });
    }

    const event = result.rows[0];
    res.json({
      ...event,
      organizerName: event.organizer_name,
      organizerAvatar: event.organizer_avatar
    });
  } catch (error) {
    next(error);
  }
};

// Criar novo evento (apenas organizador)
export const createEvent = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      title,
      description,
      date,
      time,
      location,
      type,
      total_slots,
      status
    } = req.body;

    // Se um arquivo foi enviado, usar o caminho do arquivo
    // Caso contrário, deixar nulo para usar o ícone padrão no frontend
    let imageUrl = null;
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    const insertResult = await pool.query(
      `INSERT INTO events (
        title, description, date, time, location, type, image,
        organizer_id, total_slots, filled_slots, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [
        title,
        description,
        date,
        time,
        location,
        type,
        imageUrl,
        req.userId,
        total_slots || 100,
        0,
        status || 'Ativo'
      ]
    );

    const created = await pool.query('SELECT * FROM events WHERE id = $1', [insertResult.lastID]);

    res.status(201).json({
      message: 'Evento criado com sucesso',
      event: created.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

// Atualizar evento (apenas criador)
export const updateEvent = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;

    // Verificar se evento existe e se usuário é o criador
    const eventCheck = await pool.query(
      'SELECT organizer_id FROM events WHERE id = $1',
      [id]
    );

    if (eventCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Evento não encontrado' });
    }

    if (eventCheck.rows[0].organizer_id !== req.userId) {
      return res.status(403).json({ error: 'Você não tem permissão para editar este evento' });
    }

    const {
      title,
      description,
      date,
      time,
      location,
      type,
      image,
      total_slots,
      status
    } = req.body;

    await pool.query(
      `UPDATE events SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        date = COALESCE($3, date),
        time = COALESCE($4, time),
        location = COALESCE($5, location),
        type = COALESCE($6, type),
        image = COALESCE($7, image),
        total_slots = COALESCE($8, total_slots),
        status = COALESCE($9, status)
      WHERE id = $10`,
      [title, description, date, time, location, type, image, total_slots, status, id]
    );

    const result = await pool.query('SELECT * FROM events WHERE id = $1', [id]);

    res.json({
      message: 'Evento atualizado com sucesso',
      event: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

// Deletar evento (apenas criador)
export const deleteEvent = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Verificar se evento existe e se usuário é o criador
    const eventCheck = await pool.query(
      'SELECT organizer_id FROM events WHERE id = $1',
      [id]
    );

    if (eventCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Evento não encontrado' });
    }

    if (eventCheck.rows[0].organizer_id !== req.userId) {
      return res.status(403).json({ error: 'Você não tem permissão para deletar este evento' });
    }

    // Deletar evento (inscrições serão deletadas em cascata)
    await pool.query('DELETE FROM events WHERE id = $1', [id]);

    res.json({ message: 'Evento deletado com sucesso' });
  } catch (error) {
    next(error);
  }
};

// Obter eventos do organizador
export const getMyEvents = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT e.*, u.name as organizer_name, u.avatar as organizer_avatar
       FROM events e
       JOIN users u ON e.organizer_id = u.id
       WHERE e.organizer_id = $1
       ORDER BY e.date DESC`,
      [req.userId]
    );

    res.json(result.rows);
  } catch (error) {
    next(error);
  }
};
