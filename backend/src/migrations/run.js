import pool from '../config/database.js';

const createTables = async () => {
  const client = await pool.connect();
  
  try {
    console.log('🔄 Iniciando criação das tabelas...');

    // Tabela de usuários
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'student',
        avatar TEXT,
        created_at TEXT DEFAULT (datetime('now'))
      );
    `);
    console.log('✅ Tabela users criada/verificada');

    // Tabela de eventos
    await client.query(`
      CREATE TABLE IF NOT EXISTS events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        date TEXT NOT NULL,
        time TEXT NOT NULL,
        location TEXT NOT NULL,
        type TEXT NOT NULL,
        image TEXT,
        organizer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        total_slots INTEGER NOT NULL DEFAULT 100,
        filled_slots INTEGER NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'Ativo',
        created_at TEXT DEFAULT (datetime('now'))
      );
    `);
    console.log('✅ Tabela events criada/verificada');

    // Tabela de inscrições
    await client.query(`
      CREATE TABLE IF NOT EXISTS registrations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
        status TEXT NOT NULL DEFAULT 'Confirmada',
        registered_at TEXT DEFAULT (datetime('now')),
        UNIQUE(user_id, event_id)
      );
    `);
    console.log('✅ Tabela registrations criada/verificada');

    // Criar índices para melhor performance
    await client.query('CREATE INDEX IF NOT EXISTS idx_events_organizer ON events(organizer_id);');
    await client.query('CREATE INDEX IF NOT EXISTS idx_events_date ON events(date);');
    await client.query('CREATE INDEX IF NOT EXISTS idx_registrations_user ON registrations(user_id);');
    await client.query('CREATE INDEX IF NOT EXISTS idx_registrations_event ON registrations(event_id);');
    console.log('✅ Índices criados/verificados');

    console.log('✅ Todas as tabelas foram criadas com sucesso!');
  } catch (error) {
    console.error('❌ Erro ao criar tabelas:', error);
    throw error;
  } finally {
    client.release();
  }
};

// Executar se chamado diretamente
if (import.meta.url === `file://${process.argv[1]}`) {
  console.log('🚀 Iniciando migrations...');
  createTables()
    .then(() => {
      console.log('🎉 Migrations executadas com sucesso!');
      process.exit(0);
    })
    .catch((err) => {
      console.error('❌ Erro nas migrations:', err);
      process.exit(1);
    })
    .finally(() => {
      pool.end();
    });
}

export default createTables;
