export interface LearningDemandTarget {
  id: string;
  subtopic: string;
  event?: string;
  demand?: string;
  criteria?: string;
  unit?: string;
  warfightingFunction?: string;
}

export interface TargetCompletionState {
  demandCompleted: boolean;
  criteriaCompleted: boolean;
  updatedAt: string;
}

export type CompletionMap = Record<string, TargetCompletionState>;

export type NotesMap = Record<string, string>;

export interface PersistedAppState {
  targets: LearningDemandTarget[];
  sourceFileName: string;
  importedAt: string | null;
  completionByKey: CompletionMap;
  notesByKey: NotesMap;
}

export type FilterStatus = 'all' | 'unfinished' | 'completed';
