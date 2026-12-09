import React, { useEffect, useMemo, useState } from 'react';
import { Target, CheckCircle2, FileSpreadsheet } from 'lucide-react';
import {
  CompletionMap,
  FilterStatus,
  LearningDemandTarget,
  NotesMap,
  PersistedAppState,
  TargetCompletionState,
} from './types';
import { exportTargetsToCsv, parseLearningDemandsCsv } from './utils/csvParser';
import { loadPersistedState, savePersistedState } from './utils/storage';
import { CsvImportBar } from './components/CsvImportBar';
import { FilterBar } from './components/FilterBar';
import { LearningDemandCard } from './components/LearningDemandCard';
import { CardNotesModal } from './components/CardNotesModal';

const EMPTY_COMPLETION: TargetCompletionState = {
  demandCompleted: false,
  criteriaCompleted: false,
  updatedAt: '',
};

export const App: React.FC = () => {
  const [appState, setAppState] = useState<PersistedAppState>(() => loadPersistedState());
  const [csvError, setCsvError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
  const [eventFilter, setEventFilter] = useState('');
  const [unitFilter, setUnitFilter] = useState('');
  const [wffFilter, setWffFilter] = useState('');
  const [activeNotesTargetId, setActiveNotesTargetId] = useState<string | null>(null);

  useEffect(() => {
    savePersistedState(appState);
  }, [appState]);

  const handleImportCsvText = (
    csvText: string,
    fileName: string,
    mode: 'replace' | 'append'
  ) => {
    try {
      const parsed = parseLearningDemandsCsv(csvText);
      setCsvError(null);

      setAppState((prev) => {
        let nextTargets: LearningDemandTarget[];
        if (mode === 'append' && prev.targets.length > 0) {
          const existingIds = new Set(prev.targets.map((t) => t.id));
          const merged = [...prev.targets];
          for (const item of parsed.items) {
            if (!existingIds.has(item.id)) {
              merged.push(item);
              existingIds.add(item.id);
            }
          }
          nextTargets = merged;
        } else {
          nextTargets = parsed.items;
        }

        const nextCompletion: CompletionMap = {
          ...prev.completionByKey,
          ...parsed.importedCompletion,
        };

        const nextNotes: NotesMap = {
          ...prev.notesByKey,
          ...parsed.importedNotes,
        };

        return {
          targets: nextTargets,
          sourceFileName: fileName,
          importedAt: new Date().toISOString(),
          completionByKey: nextCompletion,
          notesByKey: nextNotes,
        };
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to parse CSV file.';
      setCsvError(message);
    }
  };

  const handleToggleField = (
    targetId: string,
    field: 'demandCompleted' | 'criteriaCompleted'
  ) => {
    setAppState((prev) => {
      const current = prev.completionByKey[targetId] || EMPTY_COMPLETION;
      const updated: TargetCompletionState = {
        ...current,
        [field]: !current[field],
        updatedAt: new Date().toISOString(),
      };
      return {
        ...prev,
        completionByKey: {
          ...prev.completionByKey,
          [targetId]: updated,
        },
      };
    });
  };

  const handleUpdateNote = (targetId: string, nextNote: string) => {
    setAppState((prev) => {
      const nextNotes = { ...prev.notesByKey };
      if (nextNote.length === 0) {
        delete nextNotes[targetId];
      } else {
        nextNotes[targetId] = nextNote;
      }
      return {
        ...prev,
        notesByKey: nextNotes,
      };
    });
  };

  const handleResetChecks = () => {
    if (appState.targets.length === 0) return;
    if (!window.confirm('Reset all Event-Specific Demand and Observation Criteria checkboxes to Unfinished?')) {
      return;
    }
    setAppState((prev) => {
      const nextCompletion = { ...prev.completionByKey };
      for (const target of prev.targets) {
        delete nextCompletion[target.id];
      }
      return {
        ...prev,
        completionByKey: nextCompletion,
      };
    });
  };

  const handleClearAll = () => {
    if (appState.targets.length === 0) return;
    if (!window.confirm('Clear all imported Learning Demand Target cards, checks, and notes from this browser?')) {
      return;
    }
    setAppState({
      targets: [],
      sourceFileName: '',
      importedAt: null,
      completionByKey: {},
      notesByKey: {},
    });
    setActiveNotesTargetId(null);
    setSearchQuery('');
    setStatusFilter('all');
    setEventFilter('');
    setUnitFilter('');
    setWffFilter('');
  };

  const handleExportCsv = () => {
    if (appState.targets.length === 0) return;
    const csvContent = exportTargetsToCsv(
      appState.targets,
      appState.completionByKey,
      appState.notesByKey
    );
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const baseName = appState.sourceFileName
      ? appState.sourceFileName.replace(/\.csv$/i, '')
      : 'learning_demand_targets';
    a.href = url;
    a.download = `${baseName}_progress.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const availableEvents = useMemo(
    () =>
      Array.from(
        new Set(appState.targets.map((t) => t.event).filter((e): e is string => Boolean(e)))
      ).sort((a, b) => a.localeCompare(b)),
    [appState.targets]
  );

  const availableUnits = useMemo(
    () =>
      Array.from(
        new Set(appState.targets.map((t) => t.unit).filter((u): u is string => Boolean(u)))
      ).sort((a, b) => a.localeCompare(b)),
    [appState.targets]
  );

  const availableWffs = useMemo(
    () =>
      Array.from(
        new Set(
          appState.targets
            .map((t) => t.warfightingFunction)
            .filter((w): w is string => Boolean(w))
        )
      ).sort((a, b) => a.localeCompare(b)),
    [appState.targets]
  );

  const stats = useMemo(() => {
    let completedCards = 0;
    let totalChecksDone = 0;
    const totalChecks = appState.targets.length * 2;

    for (const target of appState.targets) {
      const c = appState.completionByKey[target.id] || EMPTY_COMPLETION;
      if (c.demandCompleted) totalChecksDone += 1;
      if (c.criteriaCompleted) totalChecksDone += 1;
      if (c.demandCompleted && c.criteriaCompleted) completedCards += 1;
    }

    return {
      all: appState.targets.length,
      completed: completedCards,
      unfinished: appState.targets.length - completedCards,
      totalChecksDone,
      totalChecks,
      percent: totalChecks > 0 ? Math.round((totalChecksDone / totalChecks) * 100) : 0,
    };
  }, [appState.targets, appState.completionByKey]);

  const filteredTargets = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return appState.targets.filter((target) => {
      const c = appState.completionByKey[target.id] || EMPTY_COMPLETION;
      const isComplete = c.demandCompleted && c.criteriaCompleted;

      if (statusFilter === 'completed' && !isComplete) return false;
      if (statusFilter === 'unfinished' && isComplete) return false;
      if (eventFilter && target.event !== eventFilter) return false;
      if (unitFilter && target.unit !== unitFilter) return false;
      if (wffFilter && target.warfightingFunction !== wffFilter) return false;

      if (!query) return true;
      return [
        target.subtopic,
        target.event,
        target.demand,
        target.criteria,
        target.unit,
        target.warfightingFunction,
        appState.notesByKey[target.id],
      ]
        .filter(Boolean)
        .some((val) => val!.toLowerCase().includes(query));
    });
  }, [
    appState.targets,
    appState.completionByKey,
    appState.notesByKey,
    statusFilter,
    eventFilter,
    unitFilter,
    wffFilter,
    searchQuery,
  ]);

  const activeNotesTarget = useMemo(
    () => appState.targets.find((t) => t.id === activeNotesTargetId) || null,
    [appState.targets, activeNotesTargetId]
  );

  const handleExportFilteredCsv = () => {
    if (filteredTargets.length === 0) return;
    const csvContent = exportTargetsToCsv(
      filteredTargets,
      appState.completionByKey,
      appState.notesByKey
    );
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');

    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;

    let eventName = eventFilter.trim();
    if (!eventName) {
      const distinctEvents = Array.from(
        new Set(filteredTargets.map((t) => t.event).filter((e): e is string => Boolean(e?.trim())))
      );
      if (distinctEvents.length === 1) {
        eventName = distinctEvents[0];
      } else if (distinctEvents.length > 1) {
        eventName = 'All-Events';
      } else {
        eventName = 'No-Event';
      }
    }

    const cleanEvent = eventName
      .replace(/[\\/:*?"<>|]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');

    const baseName = appState.sourceFileName
      ? appState.sourceFileName.replace(/\.csv$/i, '')
      : 'learning_demand_targets';

    a.href = url;
    a.download = `${dateStr}_${cleanEvent}_${baseName}_filtered.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '1rem 1rem 2.5rem' }}>
      {/* Header */}
      <header
        style={{
          marginBottom: '0.9rem',
          paddingBottom: '0.8rem',
          borderBottom: '1px solid #334155',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
          <div
            style={{
              background: '#0284c7',
              border: '1px solid #38bdf8',
              padding: '0.52rem',
              borderRadius: '8px',
              display: 'flex',
            }}
          >
            <Target size={22} color="#ffffff" />
          </div>
          <div>
            <h1
              style={{
                fontSize: '1.35rem',
                fontWeight: 700,
                letterSpacing: '-0.02em',
                color: '#f8fafc',
              }}
            >
              Learning Demand Targets
            </h1>
            <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
              Subtopic Card Tracker • Persistent Demand &amp; Observation Criteria Checklists
            </p>
          </div>
        </div>

        {/* Progress Summary Pill */}
        {appState.targets.length > 0 && (
          <div
            style={{
              background: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '8px',
              padding: '0.55rem 0.9rem',
              minWidth: '250px',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.35rem',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                fontSize: '0.78rem',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: '#cbd5e1', fontWeight: 600 }}>
                <CheckCircle2 size={14} color="#10b981" />
                {stats.completed} / {stats.all} Cards Completed
              </span>
              <span style={{ color: '#38bdf8', fontWeight: 700 }}>{stats.percent}%</span>
            </div>
            <div
              style={{
                width: '100%',
                height: '6px',
                background: '#0f172a',
                borderRadius: '999px',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${stats.percent}%`,
                  height: '100%',
                  background: stats.percent === 100 ? '#10b981' : '#38bdf8',
                  transition: 'width 0.2s ease',
                }}
              />
            </div>
            <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
              {stats.totalChecksDone} of {stats.totalChecks} checks completed • Saved automatically in browser
            </div>
          </div>
        )}
      </header>

      <main style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <CsvImportBar
          hasTargets={appState.targets.length > 0}
          sourceFileName={appState.sourceFileName}
          importedAt={appState.importedAt}
          targetCount={appState.targets.length}
          error={csvError}
          onImportCsvText={handleImportCsvText}
        />

        {appState.targets.length > 0 ? (
          <>
            <FilterBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              eventFilter={eventFilter}
              onEventFilterChange={setEventFilter}
              unitFilter={unitFilter}
              onUnitFilterChange={setUnitFilter}
              wffFilter={wffFilter}
              onWffFilterChange={setWffFilter}
              availableEvents={availableEvents}
              availableUnits={availableUnits}
              availableWffs={availableWffs}
              counts={{
                all: stats.all,
                unfinished: stats.unfinished,
                completed: stats.completed,
              }}
              filteredCount={filteredTargets.length}
              onExportCsv={handleExportCsv}
              onExportFilteredCsv={handleExportFilteredCsv}
              onResetChecks={handleResetChecks}
              onClearAll={handleClearAll}
            />

            {filteredTargets.length > 0 ? (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))',
                  gap: '0.95rem',
                  alignItems: 'stretch',
                }}
              >
                {filteredTargets.map((target) => (
                  <LearningDemandCard
                    key={target.id}
                    target={target}
                    completion={appState.completionByKey[target.id] || EMPTY_COMPLETION}
                    note={appState.notesByKey[target.id] || ''}
                    onToggleField={handleToggleField}
                    onOpenNotes={setActiveNotesTargetId}
                  />
                ))}
              </div>
            ) : (
              <div
                style={{
                  background: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  padding: '2rem',
                  textAlign: 'center',
                  color: '#94a3b8',
                  fontSize: '0.88rem',
                }}
              >
                No cards match the current search or filter criteria.
              </div>
            )}
          </>
        ) : (
          <div
            style={{
              background: '#1e293b',
              border: '1px dashed #334155',
              borderRadius: '8px',
              padding: '2.5rem 1.5rem',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.65rem',
            }}
          >
            <FileSpreadsheet size={34} color="#38bdf8" />
            <h2 style={{ fontSize: '1.05rem', fontWeight: 600, color: '#f8fafc' }}>
              No Learning Demand Cards Loaded
            </h2>
            <p style={{ maxWidth: '540px', fontSize: '0.84rem', color: '#94a3b8' }}>
              Import a Learning Demands CSV file (or click <strong style={{ color: '#2dd4bf' }}>Load Sample</strong> above) to display each subtopic as a selectable card with persistent completion checkboxes for Event-Specific Demand and Observation Criteria.
            </p>
          </div>
        )}
      </main>

      <CardNotesModal
        target={activeNotesTarget}
        note={activeNotesTarget ? appState.notesByKey[activeNotesTarget.id] || '' : ''}
        onChangeNote={handleUpdateNote}
        onClose={() => setActiveNotesTargetId(null)}
      />
    </div>
  );
};

export default App;
