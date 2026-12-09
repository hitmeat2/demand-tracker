import React, { useEffect, useState } from 'react';
import { StickyNote, X, Copy, Check, Trash2 } from 'lucide-react';
import { LearningDemandTarget } from '../types';
import { copyTextToClipboard } from '../utils/clipboard';

interface CardNotesModalProps {
  target: LearningDemandTarget | null;
  note: string;
  onChangeNote: (targetId: string, nextNote: string) => void;
  onClose: () => void;
}

export const CardNotesModal: React.FC<CardNotesModalProps> = ({
  target,
  note,
  onChangeNote,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!target) {
      setCopied(false);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [target, onClose]);

  if (!target) return null;

  const handleCopyNotes = async () => {
    if (!note) return;
    const ok = await copyTextToClipboard(note);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cardNotesModalTitle"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(2, 6, 23, 0.78)',
        zIndex: 10000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '640px',
          background: '#1e293b',
          border: '1px solid #38bdf8',
          borderRadius: '10px',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.65)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Modal Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '0.75rem',
            padding: '0.95rem 1.15rem',
            borderBottom: '1px solid #334155',
            background: '#0f172a',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem', minWidth: 0 }}>
            <StickyNote size={18} color="#2dd4bf" style={{ marginTop: '0.15rem', flexShrink: 0 }} />
            <div style={{ minWidth: 0 }}>
              <h2
                id="cardNotesModalTitle"
                style={{
                  fontSize: '0.98rem',
                  fontWeight: 700,
                  color: '#2dd4bf',
                  wordBreak: 'break-word',
                }}
              >
                {target.subtopic}
              </h2>
              <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.15rem' }}>
                Card Notes • Auto-saved with this card
                {target.unit ? ` • ${target.unit}` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Notes"
            title="Close"
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              padding: '0.2rem',
              display: 'inline-flex',
              alignItems: 'center',
              flexShrink: 0,
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body: Editable / Pasteable Notes Textarea */}
        <div style={{ padding: '1rem 1.15rem', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.5rem',
            }}
          >
            <label
              htmlFor="cardNotesTextarea"
              style={{ fontSize: '0.78rem', fontWeight: 600, color: '#cbd5e1' }}
            >
              Notes (type or paste text below)
            </label>
            <span style={{ fontSize: '0.72rem', color: '#64748b' }}>
              {note.length} {note.length === 1 ? 'char' : 'chars'}
            </span>
          </div>

          <textarea
            id="cardNotesTextarea"
            autoFocus
            rows={9}
            value={note}
            onChange={(e) => onChangeNote(target.id, e.target.value)}
            placeholder="Type or paste observations, follow-up quotes, timestamps, or supporting notes for this Learning Demand Target..."
            className="selectable-text"
            style={{
              width: '100%',
              padding: '0.75rem 0.85rem',
              background: '#020617',
              border: '1px solid #334155',
              borderRadius: '8px',
              color: '#f8fafc',
              fontSize: '0.85rem',
              lineHeight: 1.5,
              fontFamily: 'inherit',
              resize: 'vertical',
              minHeight: '180px',
            }}
          />
        </div>

        {/* Modal Footer */}
        <div
          style={{
            padding: '0.75rem 1.15rem',
            borderTop: '1px solid #334155',
            background: '#0f172a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.6rem',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button
              type="button"
              onClick={handleCopyNotes}
              disabled={!note}
              aria-label="Copy notes"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.38rem',
                background: '#1e293b',
                border: copied ? '1px solid #10b981' : '1px solid #334155',
                color: !note ? '#475569' : copied ? '#34d399' : '#38bdf8',
                borderRadius: '6px',
                padding: '0.42rem 0.85rem',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: note ? 'pointer' : 'not-allowed',
              }}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy Notes'}
            </button>

            {note && (
              <button
                type="button"
                onClick={() => onChangeNote(target.id, '')}
                aria-label="Clear notes"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  background: 'transparent',
                  border: '1px solid #334155',
                  color: '#fca5a5',
                  borderRadius: '6px',
                  padding: '0.42rem 0.75rem',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <Trash2 size={13} /> Clear
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              background: '#0284c7',
              border: '1px solid #38bdf8',
              color: '#ffffff',
              borderRadius: '6px',
              padding: '0.42rem 1rem',
              fontSize: '0.84rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
