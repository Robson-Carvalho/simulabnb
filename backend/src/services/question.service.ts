import { and, count, desc, eq, ilike, or, type SQL } from 'drizzle-orm';
import ExcelJS from 'exceljs';
import { getDb } from '../config/database';
import { BNB_2022_COMPLETE_EXAM } from '../db/bnb2022ExamPack';
import { FGV_ANALISTA_SISTEMAS_PACK } from '../db/fgvAnalistaPack';
import { answerHistory, questions } from '../db/schema';
import { AppError } from '../middlewares/error.middleware';
import {
  REQUIRED_IMPORT_COLUMNS,
  questionImportRowSchema,
  type CreateQuestionInput,
  type QuestionFilterInput,
  type QuestionImportRow
} from '../schemas/question.schema';
import { ensureDisciplineAndTopic } from './discipline.service';

export interface QuestionDto extends QuestionImportRow {
  id: string;
  createdAt: string;
}

export interface ImportRowError {
  rowNumber: number;
  field: string;
  message: string;
}

export interface SpreadsheetPreviewResult {
  fileName: string;
  totalRows: number;
  validCount: number;
  errorCount: number;
  missingColumns: string[];
  validRows: QuestionImportRow[];
  errors: ImportRowError[];
}

export function mapQuestionRowToDto(row: typeof questions.$inferSelect): QuestionDto {
  return {
    id: row.id,
    disciplina: row.disciplina,
    assunto: row.assunto,
    banca: row.banca as QuestionDto['banca'],
    ano: row.ano,
    enunciado: row.enunciado,
    alternativa_a: row.alternativaA,
    alternativa_b: row.alternativaB,
    alternativa_c: row.alternativaC,
    alternativa_d: row.alternativaD,
    alternativa_e: row.alternativaE,
    gabarito: row.gabarito as QuestionDto['gabarito'],
    comentario: row.comentario,
    dificuldade: row.dificuldade as QuestionDto['dificuldade'],
    origem: row.origem as QuestionDto['origem'],
    tipo: (row.tipo === 'CERTO_ERRADO' ||
    (!row.alternativaC.trim() && !row.alternativaD.trim() && !row.alternativaE.trim())
      ? 'CERTO_ERRADO'
      : 'MULTIPLA_ESCOLHA') as QuestionDto['tipo'],
    createdAt: row.createdAt.toISOString()
  };
}

export async function listQuestions(filters: QuestionFilterInput): Promise<{
  items: QuestionDto[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}> {
  const db = getDb();
  const conditions: SQL[] = [];

  if (filters.banca) {
    conditions.push(ilike(questions.banca, filters.banca));
  }
  if (filters.disciplina) {
    conditions.push(ilike(questions.disciplina, filters.disciplina));
  }
  if (filters.assunto) {
    conditions.push(ilike(questions.assunto, filters.assunto));
  }
  if (filters.origem) {
    conditions.push(eq(questions.origem, filters.origem));
  }
  if (filters.dificuldade) {
    conditions.push(eq(questions.dificuldade, filters.dificuldade));
  }
  if (filters.tipo) {
    conditions.push(eq(questions.tipo, filters.tipo));
  }
  if (filters.search) {
    const pattern = `%${filters.search}%`;
    const searchCond = or(
      ilike(questions.enunciado, pattern),
      ilike(questions.disciplina, pattern),
      ilike(questions.assunto, pattern)
    );
    if (searchCond) {
      conditions.push(searchCond);
    }
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
  const offset = (filters.page - 1) * filters.limit;

  const [[{ total }], rows] = await Promise.all([
    db.select({ total: count() }).from(questions).where(whereClause),
    db
      .select()
      .from(questions)
      .where(whereClause)
      .orderBy(desc(questions.createdAt))
      .limit(filters.limit)
      .offset(offset)
  ]);

  const totalPages = Math.max(1, Math.ceil(total / filters.limit));

  return {
    items: rows.map(mapQuestionRowToDto),
    total,
    page: filters.page,
    limit: filters.limit,
    totalPages
  };
}

export async function createQuestion(input: CreateQuestionInput): Promise<QuestionDto> {
  const db = getDb();
  const { disciplineId, topicId } = await ensureDisciplineAndTopic(
    input.disciplina,
    input.assunto
  );

  const [created] = await db
    .insert(questions)
    .values({
      disciplineId,
      topicId,
      disciplina: input.disciplina,
      assunto: input.assunto,
      banca: input.banca,
      ano: input.ano,
      enunciado: input.enunciado,
      alternativaA: input.alternativa_a,
      alternativaB: input.alternativa_b,
      alternativaC: input.alternativa_c,
      alternativaD: input.alternativa_d,
      alternativaE: input.alternativa_e,
      gabarito: input.gabarito,
      comentario: input.comentario,
      dificuldade: input.dificuldade,
      origem: input.origem,
      tipo: input.tipo
    })
    .returning();

  return mapQuestionRowToDto(created);
}

export async function answerQuestion(
  questionId: string,
  selectedOption: 'A' | 'B' | 'C' | 'D' | 'E'
): Promise<{
  questionId: string;
  selectedOption: 'A' | 'B' | 'C' | 'D' | 'E';
  correctOption: 'A' | 'B' | 'C' | 'D' | 'E';
  isCorrect: boolean;
  comentario: string;
}> {
  const db = getDb();
  const [question] = await db
    .select()
    .from(questions)
    .where(eq(questions.id, questionId))
    .limit(1);

  if (!question) {
    throw new AppError('Questao nao encontrada.', 404, 'QUESTION_NOT_FOUND');
  }

  const correctOption = question.gabarito as 'A' | 'B' | 'C' | 'D' | 'E';
  const isCorrect = correctOption === selectedOption;

  await db.insert(answerHistory).values({
    questionId: question.id,
    disciplina: question.disciplina,
    assunto: question.assunto,
    selectedOption,
    isCorrect
  });

  return {
    questionId: question.id,
    selectedOption,
    correctOption,
    isCorrect,
    comentario: question.comentario
  };
}

function normalizeHeader(value: string): string {
  return value
    .replace(/^\uFEFF/, '')
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, '_');
}

function detectCsvDelimiter(headerLine: string): string {
  const semicolonCount = (headerLine.match(/;/g) ?? []).length;
  const commaCount = (headerLine.match(/,/g) ?? []).length;
  return semicolonCount > commaCount ? ';' : ',';
}

function parseCsvRows(content: string): string[][] {
  const clean = content.replace(/^\uFEFF/, '');
  const firstNewline = clean.search(/\r?\n/);
  const firstLine = firstNewline >= 0 ? clean.slice(0, firstNewline) : clean;
  const delimiter = detectCsvDelimiter(firstLine);

  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i += 1) {
    const char = clean[i];
    const nextChar = clean[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        currentField += '"';
        i += 1;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        currentField += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === delimiter) {
      currentRow.push(currentField.trim());
      currentField = '';
    } else if (char === '\r' && nextChar === '\n') {
      currentRow.push(currentField.trim());
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
      i += 1;
    } else if (char === '\n') {
      currentRow.push(currentField.trim());
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
    } else {
      currentField += char;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    rows.push(currentRow);
  }

  return rows.filter((row) => row.some((cell) => cell.trim() !== ''));
}

async function parseXlsxRows(buffer: Buffer): Promise<string[][]> {
  const workbook = new ExcelJS.Workbook();
  const arrayBuffer = buffer.buffer.slice(
    buffer.byteOffset,
    buffer.byteOffset + buffer.byteLength
  );
  await workbook.xlsx.load(arrayBuffer as ArrayBuffer);

  const worksheet = workbook.worksheets[0];
  if (!worksheet) {
    throw new AppError('A planilha XLSX nao contem abas validas.', 400, 'EMPTY_WORKBOOK');
  }

  const rows: string[][] = [];
  worksheet.eachRow({ includeEmpty: false }, (row) => {
    const values: string[] = [];
    const maxCols = Math.max(row.cellCount, REQUIRED_IMPORT_COLUMNS.length);
    for (let col = 1; col <= maxCols; col += 1) {
      const cellValue = row.getCell(col).text ?? '';
      values.push(cellValue.trim());
    }
    if (values.some((v) => v !== '')) {
      rows.push(values);
    }
  });

  return rows;
}

export async function previewSpreadsheetImport(
  fileBuffer: Buffer,
  fileName: string
): Promise<SpreadsheetPreviewResult> {
  const lowerName = fileName.toLowerCase();
  let matrix: string[][];

  if (lowerName.endsWith('.csv')) {
    matrix = parseCsvRows(fileBuffer.toString('utf-8'));
  } else if (lowerName.endsWith('.xlsx')) {
    matrix = await parseXlsxRows(fileBuffer);
  } else {
    throw new AppError(
      'Formato nao suportado. Envie uma planilha .csv ou .xlsx.',
      400,
      'UNSUPPORTED_FILE_FORMAT'
    );
  }

  if (matrix.length < 2) {
    throw new AppError(
      'A planilha precisa conter a linha de cabecalho e pelo menos uma linha de questao.',
      400,
      'EMPTY_SPREADSHEET'
    );
  }

  const rawHeaders = matrix[0].map(normalizeHeader);
  const missingColumns = REQUIRED_IMPORT_COLUMNS.filter(
    (col) => !rawHeaders.includes(col)
  );

  if (missingColumns.length > 0) {
    return {
      fileName,
      totalRows: matrix.length - 1,
      validCount: 0,
      errorCount: missingColumns.length,
      missingColumns,
      validRows: [],
      errors: missingColumns.map((col) => ({
        rowNumber: 1,
        field: col,
        message: `Coluna obrigatoria ausente no cabecalho: "${col}"`
      }))
    };
  }

  const validRows: QuestionImportRow[] = [];
  const errors: ImportRowError[] = [];

  for (let i = 1; i < matrix.length; i += 1) {
    const rowValues = matrix[i];
    const rowObject: Record<string, string> = {};

    rawHeaders.forEach((header, idx) => {
      rowObject[header] = rowValues[idx] ?? '';
    });

    const parsed = questionImportRowSchema.safeParse(rowObject);
    if (parsed.success) {
      validRows.push(parsed.data);
    } else {
      parsed.error.issues.forEach((issue) => {
        errors.push({
          rowNumber: i + 1,
          field: issue.path.join('.') || 'linha',
          message: issue.message
        });
      });
    }
  }

  return {
    fileName,
    totalRows: matrix.length - 1,
    validCount: validRows.length,
    errorCount: errors.length,
    missingColumns: [],
    validRows,
    errors
  };
}

export async function confirmSpreadsheetImport(rows: QuestionImportRow[]): Promise<{
  importedCount: number;
  items: QuestionDto[];
}> {
  const db = getDb();

  const createdItems = await db.transaction(async (tx) => {
    const inserted: QuestionDto[] = [];

    for (const row of rows) {
      const { disciplineId, topicId } = await ensureDisciplineAndTopic(
        row.disciplina,
        row.assunto,
        tx
      );

      const [created] = await tx
        .insert(questions)
        .values({
          disciplineId,
          topicId,
          disciplina: row.disciplina,
          assunto: row.assunto,
          banca: row.banca,
          ano: row.ano,
          enunciado: row.enunciado,
          alternativaA: row.alternativa_a,
          alternativaB: row.alternativa_b,
          alternativaC: row.alternativa_c,
          alternativaD: row.alternativa_d,
          alternativaE: row.alternativa_e,
          gabarito: row.gabarito,
          comentario: row.comentario,
          dificuldade: row.dificuldade,
          origem: row.origem,
          tipo: row.tipo
        })
        .returning();

      inserted.push(mapQuestionRowToDto(created));
    }

    return inserted;
  });

  return {
    importedCount: createdItems.length,
    items: createdItems
  };
}

export async function importBnbFgvAnalistaPack(): Promise<{
  importedCount: number;
  skippedDuplicates: number;
  totalInPack: number;
}> {
  const db = getDb();
  const existingRows = await db.select({ enunciado: questions.enunciado }).from(questions);
  const existingSet = new Set(existingRows.map((r) => r.enunciado.trim().toLowerCase()));

  const toInsert = FGV_ANALISTA_SISTEMAS_PACK.filter(
    (q) => !existingSet.has(q.enunciado.trim().toLowerCase())
  );

  if (toInsert.length > 0) {
    await confirmSpreadsheetImport(toInsert);
  }

  return {
    importedCount: toInsert.length,
    skippedDuplicates: FGV_ANALISTA_SISTEMAS_PACK.length - toInsert.length,
    totalInPack: FGV_ANALISTA_SISTEMAS_PACK.length
  };
}

export async function importBnb2022CompleteExam(): Promise<{
  importedCount: number;
  skippedDuplicates: number;
  totalInPack: number;
}> {
  const db = getDb();
  const existingRows = await db.select({ enunciado: questions.enunciado }).from(questions);
  const existingSet = new Set(existingRows.map((r) => r.enunciado.trim().toLowerCase()));

  const toInsert = BNB_2022_COMPLETE_EXAM.filter(
    (q) => !existingSet.has(q.enunciado.trim().toLowerCase())
  );

  if (toInsert.length > 0) {
    await confirmSpreadsheetImport(toInsert);
  }

  return {
    importedCount: toInsert.length,
    skippedDuplicates: BNB_2022_COMPLETE_EXAM.length - toInsert.length,
    totalInPack: BNB_2022_COMPLETE_EXAM.length
  };
}
