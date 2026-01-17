import pool from '../config/database.js';

// Métricas do organizador
export const getOrganizerMetrics = async (req, res, next) => {
  try {
    // Total de eventos criados pelo organizador
    const totalEventsResult = await pool.query(
      'SELECT COUNT(*) as total FROM events WHERE organizer_id = $1',
      [req.userId]
    );

    // Total de inscrições nos eventos do organizador
    const totalRegistrationsResult = await pool.query(
      `SELECT COUNT(*) as total 
       FROM registrations r
       JOIN events e ON r.event_id = e.id
       WHERE e.organizer_id = $1`,
      [req.userId]
    );

    // Evento mais popular
    const popularEventResult = await pool.query(
      `SELECT e.title, e.filled_slots
       FROM events e
       WHERE e.organizer_id = $1
       ORDER BY e.filled_slots DESC
       LIMIT 1`,
      [req.userId]
    );

    // Crescimento de eventos (este mês vs mês passado)
    const currentMonth = await pool.query(
      `SELECT COUNT(*) as total
       FROM events
       WHERE organizer_id = $1
       AND strftime('%m', created_at) = strftime('%m', 'now')
       AND strftime('%Y', created_at) = strftime('%Y', 'now')`,
      [req.userId]
    );

    const lastMonth = await pool.query(
      `SELECT COUNT(*) as total
       FROM events
       WHERE organizer_id = $1
       AND strftime('%m', created_at) = strftime('%m', 'now', '-1 month')
       AND strftime('%Y', created_at) = strftime('%Y', 'now', '-1 month')`,
      [req.userId]
    );

    const currentMonthCount = parseInt(currentMonth.rows[0].total);
    const lastMonthCount = parseInt(lastMonth.rows[0].total);
    const eventsGrowth = lastMonthCount > 0 
      ? `${((currentMonthCount - lastMonthCount) / lastMonthCount * 100).toFixed(0)}%`
      : '+0%';

    res.json({
      totalEvents: parseInt(totalEventsResult.rows[0].total),
      totalRegistrations: parseInt(totalRegistrationsResult.rows[0].total),
      popularEvent: popularEventResult.rows[0]?.title || 'Nenhum evento criado',
      growth: {
        events: eventsGrowth,
        registrations: '+15% este semestre'
      }
    });
  } catch (error) {
    next(error);
  }
};
