import { CompletionMap, NotesMap, PersistedAppState } from '../types';

const STORAGE_KEY = 'learning_demand_targets_v1_state';
const PROGRESS_KEY = 'learning_demand_targets_v1_progress';
const NOTES_KEY = 'learning_demand_targets_v1_notes';

const DEFAULT_STATE: PersistedAppState = {
  targets: [],
  sourceFileName: '',
  importedAt: null,
  completionByKey: {},
  notesByKey: {},
};

function safeGetItem(key: string): string | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetItem(key: string, value: string): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, value);
  } catch (err) {
    console.error('Failed to persist Learning Demand Targets state:', err);
  }
}

export function loadPersistedState(): PersistedAppState {
  const rawState = safeGetItem(STORAGE_KEY);
  const rawProgress = safeGetItem(PROGRESS_KEY);
  const rawNotes = safeGetItem(NOTES_KEY);

  let parsedProgress: CompletionMap = {};
  if (rawProgress) {
    try {
      const candidate = JSON.parse(rawProgress);
      if (candidate && typeof candidate === 'object') {
        parsedProgress = candidate as CompletionMap;
      }
    } catch {
      parsedProgress = {};
    }
  }

  let parsedNotes: NotesMap = {};
  if (rawNotes) {
    try {
      const candidate = JSON.parse(rawNotes);
      if (candidate && typeof candidate === 'object') {
        parsedNotes = candidate as NotesMap;
      }
    } catch {
      parsedNotes = {};
    }
  }

  if (!rawState) {
    return {
      ...DEFAULT_STATE,
      completionByKey: parsedProgress,
      notesByKey: parsedNotes,
    };
  }

  try {
    const parsed = JSON.parse(rawState) as Partial<PersistedAppState>;
    const targets = Array.isArray(parsed.targets) ? parsed.targets : [];
    const mergedProgress: CompletionMap = {
      ...(parsed.completionByKey && typeof parsed.completionByKey === 'object'
        ? parsed.completionByKey
        : {}),
      ...parsedProgress,
    };
    const mergedNotes: NotesMap = {
      ...(parsed.notesByKey && typeof parsed.notesByKey === 'object'
        ? parsed.notesByKey
        : {}),
      ...parsedNotes,
    };

    return {
      targets,
      sourceFileName: typeof parsed.sourceFileName === 'string' ? parsed.sourceFileName : '',
      importedAt: typeof parsed.importedAt === 'string' ? parsed.importedAt : null,
      completionByKey: mergedProgress,
      notesByKey: mergedNotes,
    };
  } catch {
    return {
      ...DEFAULT_STATE,
      completionByKey: parsedProgress,
      notesByKey: parsedNotes,
    };
  }
}

export function savePersistedState(state: PersistedAppState): void {
  safeSetItem(STORAGE_KEY, JSON.stringify(state));
  safeSetItem(PROGRESS_KEY, JSON.stringify(state.completionByKey));
  safeSetItem(NOTES_KEY, JSON.stringify(state.notesByKey));
}

export function saveCompletionProgress(completionByKey: CompletionMap): void {
  safeSetItem(PROGRESS_KEY, JSON.stringify(completionByKey));
}
