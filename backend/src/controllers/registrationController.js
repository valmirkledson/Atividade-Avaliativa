import pool from '../config/database.js';

// Listar inscrições do usuário
export const getMyRegistrations = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT r.*, 
        e.title, e.description, e.date, e.time, e.location, e.type, e.image, e.status as event_status,
        u.name as organizer_name
       FROM registrations r
       JOIN events e ON r.event_id = e.id
       JOIN users u ON e.organizer_id = u.id
       WHERE r.user_id = $1
       ORDER BY r.registered_at DESC`,
      [req.userId]
    );

    // Formatar resposta para incluir dados do evento
    const registrations = result.rows.map(row => ({
      id: row.id,
      status: row.status,
      registered_at: row.registered_at,
      event: {
        id: row.event_id,
        title: row.title,
        description: row.description,
        date: row.date,
        time: row.time,
        location: row.location,
        type: row.type,
        image: row.image,
        status: row.event_status,
        organizerName: row.organizer_name
      }
    }));

    res.json(registrations);
  } catch (error) {
    next(error);
  }
};

// Inscrever-se em evento
export const registerToEvent = async (req, res, next) => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');

    const { event_id } = req.body;

    // Verificar se evento existe
    const eventCheck = await client.query(
      'SELECT id, organizer_id, total_slots, filled_slots, status FROM events WHERE id = $1',
      [event_id]
    );

    if (eventCheck.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Evento não encontrado' });
    }

    const event = eventCheck.rows[0];

    // Não permitir que o organizador se inscreva no próprio evento
    if (event.organizer_id === req.userId) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Você não pode se inscrever no seu próprio evento' });
    }

    // Verificar se evento está ativo
    if (event.status !== 'Ativo') {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Este evento não está aceitando inscrições' });
    }

    // Verificar se há vagas disponíveis
    if (event.filled_slots >= event.total_slots) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Não há mais vagas disponíveis para este evento' });
    }

    // Verificar se usuário já está inscrito
    const registrationCheck = await client.query(
      'SELECT id FROM registrations WHERE user_id = $1 AND event_id = $2',
      [req.userId, event_id]
    );

    if (registrationCheck.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'Você já está inscrito neste evento' });
    }

    // Criar inscrição
    const registrationResult = await client.query(
      `INSERT INTO registrations (user_id, event_id, status)
       VALUES ($1, $2, $3)`,
      [req.userId, event_id, 'Confirmada']
    );

    // Incrementar filled_slots
    await client.query(
      'UPDATE events SET filled_slots = filled_slots + 1 WHERE id = $1',
      [event_id]
    );

    await client.query('COMMIT');

    const created = await client.query('SELECT * FROM registrations WHERE id = $1', [registrationResult.lastID]);

    res.status(201).json({
      message: 'Inscrição realizada com sucesso',
      registration: created.rows[0]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    
    // Erro de unicidade (usuário já inscrito)
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Você já está inscrito neste evento' });
    }
    
    next(error);
  } finally {
    client.release();
  }
};

// Cancelar inscrição
export const cancelRegistration = async (req, res, next) => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');

    const { id } = req.params;

    // Verificar se inscrição existe e pertence ao usuário
    const registrationCheck = await client.query(
      'SELECT event_id FROM registrations WHERE id = $1 AND user_id = $2',
      [id, req.userId]
    );

    if (registrationCheck.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Inscrição não encontrada' });
    }

    const eventId = registrationCheck.rows[0].event_id;

    // Deletar inscrição
    await client.query(
      'DELETE FROM registrations WHERE id = $1',
      [id]
    );

    // Decrementar filled_slots
    await client.query(
      'UPDATE events SET filled_slots = CASE WHEN filled_slots - 1 < 0 THEN 0 ELSE filled_slots - 1 END WHERE id = $1',
      [eventId]
    );

    await client.query('COMMIT');

    res.json({ message: 'Inscrição cancelada com sucesso' });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

// Listar participantes de um evento (apenas organizador do evento)
export const getEventParticipants = async (req, res, next) => {
  try {
    const { eventId } = req.params;

    // Verificar se usuário é o organizador do evento
    const eventCheck = await pool.query(
      'SELECT organizer_id FROM events WHERE id = $1',
      [eventId]
    );

    if (eventCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Evento não encontrado' });
    }

    if (eventCheck.rows[0].organizer_id !== req.userId) {
      return res.status(403).json({ error: 'Você não tem permissão para ver os participantes deste evento' });
    }

    // Buscar participantes
    const result = await pool.query(
      `SELECT r.id, r.status, r.registered_at,
        u.id as user_id, u.name, u.email, u.avatar
       FROM registrations r
       JOIN users u ON r.user_id = u.id
       WHERE r.event_id = $1
       ORDER BY r.registered_at DESC`,
      [eventId]
    );

    res.json(result.rows);
  } catch (error) {
    next(error);
  }
};
