import React, { useRef, useState } from 'react';
import { Upload, FileSpreadsheet, Sparkles, ClipboardPaste, X, HelpCircle } from 'lucide-react';
import { SAMPLE_LEARNING_DEMANDS_CSV } from '../utils/sampleCsv';
import { HowToGuideModal } from './HowToGuideModal';

interface CsvImportBarProps {
  hasTargets: boolean;
  sourceFileName: string;
  importedAt: string | null;
  targetCount: number;
  error: string | null;
  onImportCsvText: (csvText: string, fileName: string, mode: 'replace' | 'append') => void;
}

export const CsvImportBar: React.FC<CsvImportBarProps> = ({
  hasTargets,
  sourceFileName,
  importedAt,
  targetCount,
  error,
  onImportCsvText,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showPasteModal, setShowPasteModal] = useState(false);
  const [pastedCsv, setPastedCsv] = useState('');
  const [importMode, setImportMode] = useState<'replace' | 'append'>('replace');
  const [showHowToGuide, setShowHowToGuide] = useState(false);

  const handleFile = async (file: File) => {
    const text = await file.text();
    onImportCsvText(text, file.name, hasTargets ? importMode : 'replace');
  };

  const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await handleFile(file);
    } finally {
      e.target.value = '';
    }
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await handleFile(file);
    }
  };

  const handlePasteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pastedCsv.trim()) return;
    onImportCsvText(pastedCsv, 'Pasted CSV', hasTargets ? importMode : 'replace');
    setPastedCsv('');
    setShowPasteModal(false);
  };

  return (
    <section
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      style={{
        background: isDragging ? 'rgba(56, 189, 248, 0.08)' : '#1e293b',
        border: isDragging ? '1.5px dashed #38bdf8' : '1px solid #334155',
        borderRadius: '8px',
        padding: '1rem 1.15rem',
        transition: 'background 0.15s ease, border-color 0.15s ease',
      }}
    >
      <input
        ref={fileInputRef}
        id="csvFileInput"
        type="file"
        accept=".csv,text/csv"
        onChange={handleFileInputChange}
        style={{ display: 'none' }}
        aria-label="Import Learning Demands CSV file"
      />

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.85rem',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <FileSpreadsheet size={17} color="#38bdf8" />
            <span style={{ fontWeight: 600, fontSize: '0.92rem', color: '#f8fafc' }}>
              Import Learning Demands CSV
            </span>
            {hasTargets && sourceFileName && (
              <span
                style={{
                  fontSize: '0.75rem',
                  color: '#2dd4bf',
                  background: 'rgba(45, 212, 191, 0.1)',
                  border: '1px solid rgba(45, 212, 191, 0.35)',
                  borderRadius: '999px',
                  padding: '0.1rem 0.55rem',
                }}
              >
                {sourceFileName} ({targetCount} {targetCount === 1 ? 'card' : 'cards'})
              </span>
            )}
          </div>
          <p style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
            Drop a <code style={{ color: '#cbd5e1' }}>.csv</code> file here or choose a file. Supports{' '}
            <code style={{ color: '#2dd4bf' }}>Short Description</code>,{' '}
            <code style={{ color: '#cbd5e1' }}>Event / Exercise</code>,{' '}
            <code style={{ color: '#cbd5e1' }}>Event-Specific Demand</code>,{' '}
            <code style={{ color: '#cbd5e1' }}>Observation Criteria</code>,{' '}
            <code style={{ color: '#cbd5e1' }}>Assessed Unit</code>, and{' '}
            <code style={{ color: '#cbd5e1' }}>Warfighting Function</code>.
            {importedAt ? ` Last imported ${new Date(importedAt).toLocaleString()}.` : ''}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          {hasTargets && (
            <div
              role="group"
              aria-label="CSV import mode"
              style={{
                display: 'inline-flex',
                background: '#0f172a',
                border: '1px solid #334155',
                borderRadius: '6px',
                padding: '0.15rem',
              }}
            >
              <button
                type="button"
                onClick={() => setImportMode('replace')}
                style={{
                  border: 'none',
                  borderRadius: '4px',
                  padding: '0.28rem 0.55rem',
                  fontSize: '0.74rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: importMode === 'replace' ? '#1e293b' : 'transparent',
                  color: importMode === 'replace' ? '#38bdf8' : '#94a3b8',
                }}
              >
                Replace
              </button>
              <button
                type="button"
                onClick={() => setImportMode('append')}
                style={{
                  border: 'none',
                  borderRadius: '4px',
                  padding: '0.28rem 0.55rem',
                  fontSize: '0.74rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: importMode === 'append' ? '#1e293b' : 'transparent',
                  color: importMode === 'append' ? '#38bdf8' : '#94a3b8',
                }}
              >
                Append
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              background: '#0284c7',
              border: '1px solid #38bdf8',
              color: '#ffffff',
              borderRadius: '6px',
              padding: '0.45rem 0.85rem',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <Upload size={14} /> Import CSV
          </button>

          <button
            type="button"
            onClick={() => setShowPasteModal((prev) => !prev)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              background: '#0f172a',
              border: '1px solid #334155',
              color: '#cbd5e1',
              borderRadius: '6px',
              padding: '0.45rem 0.75rem',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <ClipboardPaste size={14} /> Paste CSV
          </button>

          <button
            type="button"
            onClick={() =>
              onImportCsvText(
                SAMPLE_LEARNING_DEMANDS_CSV,
                'Sample_Learning_Demands.csv',
                hasTargets ? importMode : 'replace'
              )
            }
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              background: '#0f172a',
              border: '1px solid #334155',
              color: '#2dd4bf',
              borderRadius: '6px',
              padding: '0.45rem 0.75rem',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <Sparkles size={14} /> Load Sample
          </button>

          <button
            type="button"
            onClick={() => setShowHowToGuide(true)}
            aria-expanded={showHowToGuide}
            aria-label="Open How To Guide"
            title="How To Guide"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              background: showHowToGuide ? 'rgba(56, 189, 248, 0.15)' : '#0f172a',
              border: showHowToGuide ? '1px solid #38bdf8' : '1px solid #334155',
              color: showHowToGuide ? '#38bdf8' : '#94a3b8',
              borderRadius: '6px',
              padding: '0.45rem 0.65rem',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <HelpCircle size={15} /> Help
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          style={{
            marginTop: '0.75rem',
            background: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid #ef4444',
            color: '#fca5a5',
            padding: '0.5rem 0.75rem',
            borderRadius: '6px',
            fontSize: '0.8rem',
          }}
        >
          {error}
        </div>
      )}

      {showPasteModal && (
        <form
          onSubmit={handlePasteSubmit}
          style={{
            marginTop: '0.85rem',
            padding: '0.85rem',
            background: '#0f172a',
            border: '1px solid #334155',
            borderRadius: '8px',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.6rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <label htmlFor="pasteCsvTextarea" style={{ fontSize: '0.8rem', fontWeight: 600, color: '#cbd5e1' }}>
              Paste CSV Content (including header row)
            </label>
            <button
              type="button"
              onClick={() => setShowPasteModal(false)}
              aria-label="Close paste CSV panel"
              style={{
                background: 'transparent',
                border: 'none',
                color: '#94a3b8',
                cursor: 'pointer',
                padding: '0.15rem',
              }}
            >
              <X size={15} />
            </button>
          </div>
          <textarea
            id="pasteCsvTextarea"
            rows={5}
            value={pastedCsv}
            onChange={(e) => setPastedCsv(e.target.value)}
            placeholder="Short Description,Event / Exercise,Event-Specific Demand,Observation Criteria,Assessed Unit,Warfighting Function"
            style={{
              width: '100%',
              padding: '0.6rem 0.75rem',
              background: '#020617',
              border: '1px solid #334155',
              borderRadius: '6px',
              color: '#f8fafc',
              fontSize: '0.8rem',
              fontFamily: 'monospace',
              resize: 'vertical',
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
            <button
              type="button"
              onClick={() => setShowPasteModal(false)}
              style={{
                background: 'transparent',
                border: '1px solid #334155',
                color: '#94a3b8',
                borderRadius: '6px',
                padding: '0.38rem 0.75rem',
                fontSize: '0.78rem',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                background: '#0284c7',
                border: '1px solid #38bdf8',
                color: '#ffffff',
                borderRadius: '6px',
                padding: '0.38rem 0.85rem',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Import Pasted CSV
            </button>
          </div>
        </form>
      )}

      <HowToGuideModal
        isOpen={showHowToGuide}
        onClose={() => setShowHowToGuide(false)}
      />
    </section>
  );
};
