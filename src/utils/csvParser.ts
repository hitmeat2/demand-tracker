import { CompletionMap, LearningDemandTarget, NotesMap } from '../types';

export interface LearningDemandsParseResult {
  items: LearningDemandTarget[];
  importedCompletion: CompletionMap;
  importedNotes: NotesMap;
}

/**
 * RFC 4180 CSV parser that properly preserves commas, newlines, and escaped
 * double-quotes ("") inside double-quoted fields.
 */
export function parseCsvRows(csvText: string): string[][] {
  const cleanText = csvText.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < cleanText.length; i++) {
    const ch = cleanText[i];

    if (inQuotes) {
      if (ch === '"') {
        if (cleanText[i + 1] === '"') {
          currentField += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        currentField += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      currentRow.push(currentField.trim());
      currentField = '';
    } else if (ch === '\r') {
      if (cleanText[i + 1] === '\n') {
        i++;
      }
      currentRow.push(currentField.trim());
      if (currentRow.some((cell) => cell.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentField = '';
    } else if (ch === '\n') {
      currentRow.push(currentField.trim());
      if (currentRow.some((cell) => cell.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentField = '';
    } else {
      currentField += ch;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    if (currentRow.some((cell) => cell.length > 0)) {
      rows.push(currentRow);
    }
  }

  return rows;
}

const normalizeHeader = (header: string): string =>
  header.trim().toLowerCase().replace(/\s+/g, ' ');

const normalizePart = (value?: string): string =>
  (value || '').trim().toLowerCase().replace(/\s+/g, ' ');

/**
 * Deterministic FNV-1a 32-bit hash for generating compact, stable target keys
 * across browser restarts and CSV re-imports.
 */
function hashString(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

export function buildTargetBaseFingerprint(item: Omit<LearningDemandTarget, 'id'>): string {
  const composite = [
    normalizePart(item.subtopic),
    normalizePart(item.event),
    normalizePart(item.demand),
    normalizePart(item.criteria),
    normalizePart(item.unit),
    normalizePart(item.warfightingFunction),
  ].join('|');
  return `ldt_${hashString(composite)}`;
}

const parseBooleanCell = (value: string): boolean | undefined => {
  const norm = value.trim().toLowerCase();
  if (!norm) return undefined;
  if (['true', 'yes', '1', 'completed', 'complete', 'done', 'x'].includes(norm)) return true;
  if (['false', 'no', '0', 'unfinished', 'incomplete', 'pending'].includes(norm)) return false;
  return undefined;
};

/**
 * Extracts supported Learning Demands CSV fields (matching 2.13 format),
 * dropping any extra columns while preserving quoted commas.
 * Also supports optional "Demand Completed" / "Criteria Completed" columns
 * when re-importing an exported progress CSV.
 */
export function parseLearningDemandsCsv(csvText: string): LearningDemandsParseResult {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) {
    throw new Error('CSV must include a header row and at least one data row.');
  }

  const headers = rows[0].map(normalizeHeader);
  const idxShortDesc = headers.indexOf('short description');
  if (idxShortDesc === -1) {
    throw new Error('Missing required "Short Description" column in CSV header.');
  }

  const idxEvent = headers.indexOf('event / exercise');
  const idxDemand = headers.indexOf('event-specific demand');
  const idxCriteria = headers.indexOf('observation criteria');
  const idxUnit = headers.indexOf('assessed unit');
  const idxWff = headers.indexOf('warfighting function');
  const idxDemandDone = headers.indexOf('demand completed');
  const idxCriteriaDone = headers.indexOf('criteria completed');
  const idxNotes = headers.indexOf('notes');

  const getCell = (row: string[], idx: number): string =>
    idx >= 0 && idx < row.length ? row[idx].trim() : '';

  const items: LearningDemandTarget[] = [];
  const importedCompletion: CompletionMap = {};
  const importedNotes: NotesMap = {};
  const seenCounts = new Map<string, number>();

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const subtopic = getCell(row, idxShortDesc);
    if (!subtopic) continue;

    const event = getCell(row, idxEvent);
    const demand = getCell(row, idxDemand);
    const criteria = getCell(row, idxCriteria);
    const unit = getCell(row, idxUnit);
    const warfightingFunction = getCell(row, idxWff);

    const baseItem: Omit<LearningDemandTarget, 'id'> = {
      subtopic,
      ...(event ? { event } : {}),
      ...(demand ? { demand } : {}),
      ...(criteria ? { criteria } : {}),
      ...(unit ? { unit } : {}),
      ...(warfightingFunction ? { warfightingFunction } : {}),
    };

    const baseKey = buildTargetBaseFingerprint(baseItem);
    const occ = seenCounts.get(baseKey) || 0;
    seenCounts.set(baseKey, occ + 1);
    const id = occ === 0 ? baseKey : `${baseKey}_${occ}`;

    items.push({
      id,
      ...baseItem,
    });

    const demandDoneVal = parseBooleanCell(getCell(row, idxDemandDone));
    const criteriaDoneVal = parseBooleanCell(getCell(row, idxCriteriaDone));
    if (demandDoneVal !== undefined || criteriaDoneVal !== undefined) {
      importedCompletion[id] = {
        demandCompleted: Boolean(demandDoneVal),
        criteriaCompleted: Boolean(criteriaDoneVal),
        updatedAt: new Date().toISOString(),
      };
    }

    const noteVal = getCell(row, idxNotes);
    if (noteVal) {
      importedNotes[id] = noteVal;
    }
  }

  if (items.length === 0) {
    throw new Error('No rows with a non-empty "Short Description" were found in the CSV.');
  }

  return {
    items,
    importedCompletion,
    importedNotes,
  };
}

function escapeCsvCell(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function exportTargetsToCsv(
  targets: LearningDemandTarget[],
  completionByKey: CompletionMap,
  notesByKey: NotesMap = {}
): string {
  const header = [
    'Short Description',
    'Event / Exercise',
    'Event-Specific Demand',
    'Demand Completed',
    'Observation Criteria',
    'Criteria Completed',
    'Assessed Unit',
    'Warfighting Function',
    'Notes',
  ];

  const lines = [header.map(escapeCsvCell).join(',')];

  for (const t of targets) {
    const status = completionByKey[t.id];
    const row = [
      t.subtopic,
      t.event || '',
      t.demand || '',
      status?.demandCompleted ? 'Completed' : 'Unfinished',
      t.criteria || '',
      status?.criteriaCompleted ? 'Completed' : 'Unfinished',
      t.unit || '',
      t.warfightingFunction || '',
      notesByKey[t.id] || '',
    ];
    lines.push(row.map(escapeCsvCell).join(','));
  }

  return lines.join('\r\n');
}
