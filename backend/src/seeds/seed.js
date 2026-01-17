import bcrypt from 'bcryptjs';
import pool from '../config/database.js';

const seedDatabase = async () => {
  const client = await pool.connect();

  try {
    console.log('🌱 Iniciando seed do banco de dados...');

    await client.query('BEGIN');

    // Limpar dados existentes (ordem importante por causa das foreign keys)
    await client.query('DELETE FROM registrations');
    await client.query('DELETE FROM events');
    await client.query('DELETE FROM users');
    await client.query("DELETE FROM sqlite_sequence WHERE name IN ('users','events','registrations')");
    console.log('✅ Dados antigos removidos');

    // Criar usuários de teste
    const passwordHash = await bcrypt.hash('senha123', 10);

    // Usuário 1: Organizador
    await client.query(
      `INSERT INTO users (name, email, password_hash, role) 
       VALUES ($1, $2, $3, $4)`,
      ['João Silva', 'joao@ufsc.br', passwordHash, 'organizer']
    );

    // Usuário 2: Estudante
    await client.query(
      `INSERT INTO users (name, email, password_hash, role) 
       VALUES ($1, $2, $3, $4)`,
      ['Maria Santos', 'maria@ufsc.br', passwordHash, 'student']
    );

    console.log('✅ Usuários criados:');
    console.log('   👨‍🏫 Organizador: joao@ufsc.br / senha123');
    console.log('   👨‍🎓 Estudante: maria@ufsc.br / senha123');

    // Eventos de exemplo para teste
    await client.query(
      `INSERT INTO events (title, description, date, time, location, type, image, organizer_id, total_slots, filled_slots, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      ['Palestra de Boas-vindas', 'Apresentação do projeto e boas-vindas aos participantes.', '2026-02-05', '19:00', 'Auditório Principal', 'Palestra', null, 1, 120, 1, 'Ativo']
    );
    await client.query(
      `INSERT INTO events (title, description, date, time, location, type, image, organizer_id, total_slots, filled_slots, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      ['Workshop de React', 'Workshop prático com React e TypeScript.', '2026-02-10', '14:00', 'Laboratório 2', 'Workshop', null, 1, 40, 0, 'Ativo']
    );

    // Inscrição de teste (Maria no evento 1)
    await client.query(
      `INSERT INTO registrations (user_id, event_id, status)
       VALUES ($1, $2, $3)`,
      [2, 1, 'Confirmada']
    );

    await client.query('COMMIT');

    console.log('\n🎉 Seed concluído com sucesso!');
    console.log('\n📋 Resumo:');
    console.log('   - 2 usuários criados');
    console.log('   - 2 eventos');
    console.log('   - 1 inscrição');

    console.log('\n🔑 Credenciais de acesso:');
    console.log('   Organizador: joao@ufsc.br / senha123');
    console.log('   Estudante: maria@ufsc.br / senha123\n');

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Erro no seed:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
};

// Executar seed
seedDatabase()
  .then(() => {
    console.log('✅ Processo finalizado');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Falha no seed:', error);
    process.exit(1);
  });
