# Regras de Arquitetura — SimulaBNB

## 1. Topologia de Serviços
- O sistema possui **apenas dois containers**: `backend` (Express na porta `4040`) e `frontend` (Nginx servindo build estático na porta `80`).
- **Proibido** adicionar serviços de PostgreSQL, MySQL ou Redis em `docker-compose.yml` ou `docker-compose.dev.yml`. O banco de dados é sempre externo/online via `DATABASE_URL`.
- O Nginx do `frontend` é responsável pelo proxy reverso de `/api/` para `http://backend:4040/api/` e pelo fallback SPA para `/index.html`.

## 2. Organização do Backend (`backend/src/`)
- `config/`: leitura e validação de variáveis de ambiente (`env.ts`) e pool de conexão PostgreSQL (`database.ts`).
- `schemas/`: schemas Zod por domínio (fonte única de validação e inferência de tipos).
- `routes/`: declaração enxuta de rotas Express, ligando middlewares de auth/validação aos controllers.
- `controllers/`: extração dos dados validados, chamada aos services e formatação da resposta HTTP.
- `services/`: regras de negócio, parsing de planilhas, cálculos de simulados/analytics e acesso a dados.
- `middlewares/`: autenticação JWT, validação Zod e tratamento centralizado de erros.

## 3. Organização do Frontend (`frontend/src/`)
- `components/ui/`: primitivos reutilizáveis no padrão shadcn/ui estilizados com tokens da paleta BNB.
- `components/`: layout shell, navegação e blocos de domínio reutilizáveis.
- `pages/`: páginas por módulo funcional (Dashboard, Banco de Questões, Importação, Disciplinas, Cronograma, Simulados, Login).
- `services/`: cliente HTTP tipado (`api.ts`) e serviços por domínio.
- `types/`: contratos TypeScript espelhando as respostas da API.
- `styles/`: tokens CSS e configuração global do Tailwind.
