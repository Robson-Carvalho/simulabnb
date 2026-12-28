# Regras de Segurança — SimulaBNB

1. **Segredos e Ambiente:**
   - Jamais commite `.env`, chaves privadas, tokens Coolify ou credenciais de banco.
   - Valide variáveis críticas na inicialização (`backend/src/config/env.ts`).
2. **Autenticação e Senhas:**
   - Hash de senhas com `bcryptjs` respeitando `SALT_ROUNDS` (mínimo 10).
   - Tokens JWT assinados com `JWT_SECRET` forte e expiração configurável (`JWT_EXPIRES_IN`).
   - Rotas privadas devem exigir `authenticate` middleware (`Authorization: Bearer <token>`).
3. **Validação e Banco de Dados:**
   - Toda entrada de API e linha de planilha importada é validada com Zod.
   - Todas as queries ao PostgreSQL externo usam placeholders parametrizados (`$1`, `$2`).
   - Upload de planilhas limitado por tamanho (ex.: 10 MB) e extensão/MIME permitidos (`.csv`, `.xlsx`).
4. **Hardening HTTP:**
   - `helmet()` habilitado no Express.
   - CORS restrito às origens configuradas em `CORS_ORIGIN`.
   - Nginx aplica `X-Content-Type-Options`, `X-Frame-Options` e `Referrer-Policy`.
