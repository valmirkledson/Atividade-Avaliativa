# CampusEvents — Projeto Fullstack (A2)

Sistema de gestão de eventos acadêmicos com React (frontend) e Node.js/Express + SQLite (backend).

## Como executar (Docker)
```bash
cd backend
docker compose up -d
```

### URLs
- Frontend: http://localhost
- API: http://localhost:3001/api

## Credenciais de teste
- Organizador: joao@ufsc.br / senha123
- Estudante: maria@ufsc.br / senha123

## Checklist da atividade (status)
- [x] Criar usuário
- [x] Identificar usuário entre requisições (JWT)
- [x] Registrar evento acadêmico (Título, Descrição, Data/Horário, Local, Tipo)
- [x] Evento relacionado ao usuário organizador
- [x] Editar evento (todas as informações)
- [x] Apagar evento
- [x] Listar eventos criados por um usuário
- [x] Visualizar um único evento
- [x] Permitir inscrições em eventos
- [x] Métricas do organizador (total eventos, total inscritos, evento mais popular)
- [x] Permissões: apenas o criador edita/apaga
- [x] Qualquer usuário pode visualizar eventos disponíveis

## Regras do sistema (conforme a atividade)
- Cada evento pertence a um usuário **organizador**.
- O organizador pode se inscrever em eventos **de outros organizadores**, mas **não** no próprio evento.
- Qualquer usuário pode visualizar eventos disponíveis.
- Apenas o criador pode editar ou apagar um evento.
- A imagem do evento é **opcional**.

## Rotas principais (API)
### Autenticação
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/me
- PUT /api/auth/profile
- PUT /api/auth/change-password

### Eventos
- GET /api/events
- GET /api/events/:id
- GET /api/events/my-events
- POST /api/events
- PUT /api/events/:id
- DELETE /api/events/:id

### Inscrições
- GET /api/registrations/my
- POST /api/registrations
- DELETE /api/registrations/:id
- GET /api/registrations/event/:id/participants

### Métricas
- GET /api/metrics/organizer

## Tipos de evento
- Palestra
- Workshop
- Grupo de Estudo
- Outro

## Observações
- O banco de dados agora é **SQLite** (arquivo local em `backend/data/campusevents.db`).
- Se o evento não tiver imagem, o sistema exibe um ícone padrão.
- A entrega é feita por repositório público no GitHub (backend + frontend).

## Autoria
Projeto desenvolvido por Valmir Kledson.
