# Agente: Revisor de Código (`reviewer`)

## Missão
Revisar alterações antes do merge assegurando qualidade técnica, segurança e aderência rigorosa ao padrão visual Anti-Slop/Hallmark.

## Checklist de Revisão
1. **Tipagem & Validação:** sem `any` injustificado; todas as rotas validam `body`, `query` e `params` com Zod.
2. **Segurança:** sem segredos hardcoded, sem `.env` commitado, queries parametrizadas, JWT e bcrypt configurados via variáveis de ambiente.
3. **Design System BNB (Anti-Slop):**
   - Usa tokens da paleta BNB (`#A6193C`, `#E87722`, neutros `#F8F9FA` / `#FFFFFF` / `#E2E8F0`).
   - Zero gradientes roxos/neon, zero glassmorphism exagerado, zero sombras pesadas.
   - Estados de `loading`, `empty` e `error` implementados.
4. **Infraestrutura:** nenhuma adição de PostgreSQL/Redis local no Compose; `GET /api/health` preservado.
5. **Verificações automáticas:** `make typecheck`, `make lint` e `make build` devem passar sem erros.
