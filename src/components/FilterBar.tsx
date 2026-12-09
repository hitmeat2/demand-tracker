import React from 'react';
import { Search, Download, Filter, RotateCcw, Trash2 } from 'lucide-react';
import { FilterStatus } from '../types';

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  statusFilter: FilterStatus;
  onStatusFilterChange: (status: FilterStatus) => void;
  eventFilter: string;
  onEventFilterChange: (event: string) => void;
  unitFilter: string;
  onUnitFilterChange: (unit: string) => void;
  wffFilter: string;
  onWffFilterChange: (wff: string) => void;
  availableEvents: string[];
  availableUnits: string[];
  availableWffs: string[];
  counts: {
    all: number;
    unfinished: number;
    completed: number;
  };
  filteredCount: number;
  onExportCsv: () => void;
  onExportFilteredCsv: () => void;
  onResetChecks: () => void;
  onClearAll: () => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  eventFilter,
  onEventFilterChange,
  unitFilter,
  onUnitFilterChange,
  wffFilter,
  onWffFilterChange,
  availableEvents,
  availableUnits,
  availableWffs,
  counts,
  filteredCount,
  onExportCsv,
  onExportFilteredCsv,
  onResetChecks,
  onClearAll,
}) => {
  const tabs: Array<{ key: FilterStatus; label: string; count: number }> = [
    { key: 'all', label: 'All', count: counts.all },
    { key: 'unfinished', label: 'Unfinished', count: counts.unfinished },
    { key: 'completed', label: 'Completed', count: counts.completed },
  ];

  return (
    <section
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
        background: '#1e293b',
        border: '1px solid #334155',
        borderRadius: '8px',
        padding: '0.85rem 1rem',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
        }}
      >
        {/* Status Filter Pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
          {tabs.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onStatusFilterChange(tab.key)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.36rem 0.7rem',
                  borderRadius: '6px',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: active ? 'rgba(56, 189, 248, 0.16)' : '#0f172a',
                  border: active ? '1px solid #38bdf8' : '1px solid #334155',
                  color: active ? '#38bdf8' : '#cbd5e1',
                }}
              >
                <span>{tab.label}</span>
                <span
                  style={{
                    fontSize: '0.7rem',
                    padding: '0.02rem 0.38rem',
                    borderRadius: '999px',
                    background: active ? 'rgba(56, 189, 248, 0.2)' : '#1e293b',
                    color: active ? '#7dd3fc' : '#94a3b8',
                  }}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Utility Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={onExportCsv}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              background: '#0f172a',
              border: '1px solid #334155',
              color: '#38bdf8',
              borderRadius: '6px',
              padding: '0.36rem 0.7rem',
              fontSize: '0.76rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <Download size={13} /> Export CSV
          </button>

          <button
            type="button"
            onClick={onExportFilteredCsv}
            disabled={filteredCount === 0}
            title={
              filteredCount === 0
                ? 'No filtered cards to export'
                : `Export ${filteredCount} filtered card${filteredCount === 1 ? '' : 's'} to CSV`
            }
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              background: '#0f172a',
              border: '1px solid #334155',
              color: filteredCount === 0 ? '#64748b' : '#2dd4bf',
              borderRadius: '6px',
              padding: '0.36rem 0.7rem',
              fontSize: '0.76rem',
              fontWeight: 600,
              cursor: filteredCount === 0 ? 'not-allowed' : 'pointer',
              opacity: filteredCount === 0 ? 0.6 : 1,
            }}
          >
            <Filter size={13} /> Export Filtered ({filteredCount})
          </button>

          <button
            type="button"
            onClick={onResetChecks}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              background: '#0f172a',
              border: '1px solid #334155',
              color: '#fbbf24',
              borderRadius: '6px',
              padding: '0.36rem 0.7rem',
              fontSize: '0.76rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <RotateCcw size={13} /> Reset Checks
          </button>

          <button
            type="button"
            onClick={onClearAll}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              background: '#0f172a',
              border: '1px solid #334155',
              color: '#fca5a5',
              borderRadius: '6px',
              padding: '0.36rem 0.7rem',
              fontSize: '0.76rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <Trash2 size={13} /> Clear Cards
          </button>
        </div>
      </div>

      {/* Search & Optional Facets */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '0.6rem',
        }}
      >
        <div style={{ position: 'relative' }}>
          <Search
            size={14}
            color="#64748b"
            style={{ position: 'absolute', left: '0.7rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter cards by subtopic, event, demand, criteria, unit, or WFF..."
            aria-label="Filter cards"
            style={{
              width: '100%',
              padding: '0.48rem 0.75rem 0.48rem 2.1rem',
              background: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '6px',
              color: '#f8fafc',
              fontSize: '0.82rem',
            }}
          />
        </div>

        {availableEvents.length > 0 && (
          <select
            value={eventFilter}
            onChange={(e) => onEventFilterChange(e.target.value)}
            aria-label="Filter by Event / Exercise"
            style={{
              padding: '0.48rem 0.7rem',
              background: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '6px',
              color: '#f8fafc',
              fontSize: '0.82rem',
            }}
          >
            <option value="">All Events / Exercises ({availableEvents.length})</option>
            {availableEvents.map((event) => (
              <option key={event} value={event}>
                {event}
              </option>
            ))}
          </select>
        )}

        {availableUnits.length > 0 && (
          <select
            value={unitFilter}
            onChange={(e) => onUnitFilterChange(e.target.value)}
            aria-label="Filter by Assessed Unit"
            style={{
              padding: '0.48rem 0.7rem',
              background: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '6px',
              color: '#f8fafc',
              fontSize: '0.82rem',
            }}
          >
            <option value="">All Assessed Units ({availableUnits.length})</option>
            {availableUnits.map((unit) => (
              <option key={unit} value={unit}>
                {unit}
              </option>
            ))}
          </select>
        )}

        {availableWffs.length > 0 && (
          <select
            value={wffFilter}
            onChange={(e) => onWffFilterChange(e.target.value)}
            aria-label="Filter by Warfighting Function"
            style={{
              padding: '0.48rem 0.7rem',
              background: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '6px',
              color: '#f8fafc',
              fontSize: '0.82rem',
            }}
          >
            <option value="">All Warfighting Functions ({availableWffs.length})</option>
            {availableWffs.map((wff) => (
              <option key={wff} value={wff}>
                {wff}
              </option>
            ))}
          </select>
        )}
      </div>
    </section>
  );
};
