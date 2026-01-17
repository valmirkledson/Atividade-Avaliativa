import createTables from './migrations/run.js';
import pool from './config/database.js';

async function runMigrations() {
  console.log('🚀 Iniciando migrations...');

  try {
    await createTables();
    console.log('🎉 Migrations executadas com sucesso!');
  } catch (error) {
    console.error('❌ Erro nas migrations:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

runMigrations();
