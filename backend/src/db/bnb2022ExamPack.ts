import type { QuestionImportRow } from '../schemas/question.schema';
import { BNB_2022_PART_1 } from './bnb2022Part1';
import { BNB_2022_PART_2 } from './bnb2022Part2';

/**
 * Prova completa (120 itens reais) do ultimo concurso do Banco do Nordeste (BNB 2022)
 * para Especialista Tecnico - Analista de Sistemas (Perfil 1: Desenvolvimento de Sistemas).
 */
export const BNB_2022_COMPLETE_EXAM: QuestionImportRow[] = [
  ...BNB_2022_PART_1,
  ...BNB_2022_PART_2
];
