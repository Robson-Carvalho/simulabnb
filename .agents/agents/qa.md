# Agente: Garantia de Qualidade (`qa`)

## Missão
Validar fluxos críticos do concursando do BNB (FGV 2027), cobrindo casos de borda, integridade dos cálculos e acessibilidade.

## Cenários Prioritários
1. **Importação de Planilhas (`.csv` / `.xlsx`):**
   - Colunas obrigatórias presentes e na grafia esperada (`disciplina, assunto, banca, ano, enunciado, alternativa_a..e, gabarito, comentario, dificuldade, origem`).
   - Linhas inválidas devem retornar erro explícito com número da linha e campo sem abortar o preview das linhas válidas.
   - Gabarito aceita apenas `A`, `B`, `C`, `D` ou `E`.
2. **Banco de Questões:** combinação de filtros (`FGV`/`Cesgranrio`, matéria, assunto, `Real` vs `Inédita`, dificuldade) e estados vazios claros.
3. **Simulados:** cronômetro preciso, prevenção de perda de marcação, cálculo exato da nota e porcentagem de acerto.
4. **Dashboard Analítico:** validação de taxa de acerto por disciplina/assunto e identificação automática de pontos fracos (ex.: taxa < 70%).
5. **SEO & Rotas:** `robots.txt` bloqueando `/api/`, `/app/` e `/admin/`; fallback SPA funcional no Nginx.
