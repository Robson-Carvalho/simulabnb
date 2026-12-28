---
name: import-questions
description: Validação, preview e importação de questões via planilha (.csv ou .xlsx) no SimulaBNB.
---

# Skill: Importação de Questões (`.csv` / `.xlsx`)

Use esta skill sempre que implementar, estender ou auditar o fluxo de importação em lote de questões para o concurso do BNB.

## Colunas Obrigatórias da Planilha
A primeira linha (cabeçalho) deve conter exatamente estas colunas (case-insensitive, normalizadas com `trim().toLowerCase()`):
1. `disciplina` (string, obrigatório)
2. `assunto` (string, obrigatório)
3. `banca` (`FGV` | `Cesgranrio` | outra banca válida)
4. `ano` (inteiro entre 2000 e 2035)
5. `enunciado` (string, mínimo 10 caracteres)
6. `alternativa_a` (string, obrigatório)
7. `alternativa_b` (string, obrigatório)
8. `alternativa_c` (string, obrigatório)
9. `alternativa_d` (string, obrigatório)
10. `alternativa_e` (string, obrigatório)
11. `gabarito` (`A` | `B` | `C` | `D` | `E`, normalizado em maiúscula)
12. `comentario` (string, opcional — recomendado para revisão)
13. `dificuldade` (`FACIL` | `MEDIA` | `DIFICIL`)
14. `origem` (`REAL` | `INEDITA`)

## Fluxo Padrão
1. **Upload / Parse:** aceitar `.csv` (UTF-8 com `,` ou `;`) e `.xlsx` via `POST /api/questions/import/preview`.
2. **Validação linha a linha:** aplicar `questionImportRowSchema` (Zod) em cada linha. Registrar `rowNumber`, `field` e `message` sem interromper o processamento das demais linhas.
3. **Preview no Frontend:** mostrar total de linhas, válidas vs. com erro, tabela paginada de prévia e lista detalhada de erros por linha.
4. **Confirmação:** enviar apenas as linhas válidas para `POST /api/questions/import/confirm`, realizando upsert seguro de `disciplina` e `assunto` antes de inserir as questões em transação.
