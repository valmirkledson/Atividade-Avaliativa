
// ARQUIVO OBSOLETO - Dados agora vêm do banco de dados PostgreSQL via API
// Os dados reais são gerenciados pelo backend em /backend/src/seeds/seed.js

// Arrays vazios mantidos apenas para compatibilidade de código legado
export const mockUsers = [];
export const mockEvents = [];
export const mockRegistrations = [];
export const mockMetrics = {
  totalEvents: 0,
  totalRegistrations: 0,
  popularEvent: '',
  growth: {
    events: '',
    registrations: ''
  }
};

// NOTA: Para ver usuários cadastrados, acesse o banco de dados:
// - Via Adminer: http://localhost:8080
// - Ou use: docker exec -it campusevents_db psql -U postgres -d campusevents -c "SELECT * FROM users;"
//
// Usuários cadastrados no banco:
// - joao@ufsc.br / senha123 (Organizador)
// - maria@ufsc.br / senha123 (Estudante)

