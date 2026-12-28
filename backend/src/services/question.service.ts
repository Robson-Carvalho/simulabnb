import ExcelJS from 'exceljs';
import { AppError } from '../middlewares/error.middleware';
import {
  REQUIRED_IMPORT_COLUMNS,
  questionImportRowSchema,
  type CreateQuestionInput,
  type QuestionFilterInput,
  type QuestionImportRow
} from '../schemas/question.schema';
import { ensureDisciplineAndTopic } from './discipline.service';
import {
  answerHistoryStore,
  generateId,
  questionsStore,
  type QuestionRecord
} from './store.service';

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

export function listQuestions(filters: QuestionFilterInput): {
  items: QuestionRecord[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
} {
  let result = [...questionsStore];

  if (filters.banca) {
    const bancaLower = filters.banca.toLowerCase();
    result = result.filter((q) => q.banca.toLowerCase() === bancaLower);
  }
  if (filters.disciplina) {
    const discLower = filters.disciplina.toLowerCase();
    result = result.filter((q) => q.disciplina.toLowerCase() === discLower);
  }
  if (filters.assunto) {
    const topicLower = filters.assunto.toLowerCase();
    result = result.filter((q) => q.assunto.toLowerCase() === topicLower);
  }
  if (filters.origem) {
    result = result.filter((q) => q.origem === filters.origem);
  }
  if (filters.dificuldade) {
    result = result.filter((q) => q.dificuldade === filters.dificuldade);
  }
  if (filters.search) {
    const term = filters.search.toLowerCase();
    result = result.filter(
      (q) =>
        q.enunciado.toLowerCase().includes(term) ||
        q.disciplina.toLowerCase().includes(term) ||
        q.assunto.toLowerCase().includes(term)
    );
  }

  const total = result.length;
  const totalPages = Math.max(1, Math.ceil(total / filters.limit));
  const start = (filters.page - 1) * filters.limit;
  const items = result.slice(start, start + filters.limit);

  return {
    items,
    total,
    page: filters.page,
    limit: filters.limit,
    totalPages
  };
}

export function createQuestion(input: CreateQuestionInput): QuestionRecord {
  ensureDisciplineAndTopic(input.disciplina, input.assunto);

  const created: QuestionRecord = {
    ...input,
    id: generateId('q'),
    createdAt: new Date().toISOString()
  };

  questionsStore.unshift(created);
  return created;
}

export function answerQuestion(
  questionId: string,
  selectedOption: 'A' | 'B' | 'C' | 'D' | 'E'
): {
  questionId: string;
  selectedOption: 'A' | 'B' | 'C' | 'D' | 'E';
  correctOption: 'A' | 'B' | 'C' | 'D' | 'E';
  isCorrect: boolean;
  comentario: string;
} {
  const question = questionsStore.find((q) => q.id === questionId);
  if (!question) {
    throw new AppError('Questao nao encontrada.', 404, 'QUESTION_NOT_FOUND');
  }

  const isCorrect = question.gabarito === selectedOption;

  answerHistoryStore.push({
    id: generateId('ans'),
    questionId: question.id,
    disciplina: question.disciplina,
    assunto: question.assunto,
    selectedOption,
    isCorrect,
    answeredAt: new Date().toISOString()
  });

  return {
    questionId: question.id,
    selectedOption,
    correctOption: question.gabarito,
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

export function confirmSpreadsheetImport(rows: QuestionImportRow[]): {
  importedCount: number;
  items: QuestionRecord[];
} {
  const createdItems = rows.map((row) => createQuestion(row));
  return {
    importedCount: createdItems.length,
    items: createdItems
  };
}
