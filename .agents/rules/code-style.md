# Regras de Estilo de Código — SimulaBNB

## TypeScript
- `strict: true` obrigatório em `backend/tsconfig.json` e `frontend/tsconfig.json`.
- Proibido o uso de `any`; prefira `unknown` + refinamento (type guards ou Zod).
- Exporte tipos explícitos para contratos de API e props de componentes.

## Nomenclatura
- Arquivos de componentes React: `PascalCase.tsx` (ex.: `QuestionCard.tsx`).
- Arquivos utilitários, serviços, rotas, controllers e schemas: `kebab-case.ts` ou `camelCase.ts` consistente por pasta (`*.routes.ts`, `*.controller.ts`, `*.service.ts`, `*.schema.ts`).
- Variáveis e funções: `camelCase`; constantes globais: `UPPER_SNAKE_CASE`; tipos e interfaces: `PascalCase`.

## Validação e Erros
- Toda entrada HTTP (`body`, `query`, `params`) deve passar pelo middleware de validação Zod.
- Erros operacionais no backend usam `AppError` (status HTTP, código e mensagem segura).
- No frontend, chamadas assíncronas tratam sempre `loading`, `error` e `empty`.

## Qualidade Contínua
- Antes de concluir qualquer tarefa, execute `make typecheck` e `make lint`.
