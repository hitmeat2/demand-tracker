import React, { useState } from 'react';
import { Check, Copy, CheckCircle2, Circle, StickyNote } from 'lucide-react';
import { LearningDemandTarget, TargetCompletionState } from '../types';
import { copyTextToClipboard } from '../utils/clipboard';

interface LearningDemandCardProps {
  target: LearningDemandTarget;
  completion: TargetCompletionState;
  note: string;
  onToggleField: (targetId: string, field: 'demandCompleted' | 'criteriaCompleted') => void;
  onOpenNotes: (targetId: string) => void;
}

export const LearningDemandCard: React.FC<LearningDemandCardProps> = ({
  target,
  completion,
  note,
  onToggleField,
  onOpenNotes,
}) => {
  const [copiedKey, setCopiedKey] = useState<'card' | 'demand' | 'criteria' | null>(null);

  const { demandCompleted, criteriaCompleted } = completion;
  const isFullyCompleted = demandCompleted && criteriaCompleted;
  const isPartiallyCompleted = (demandCompleted || criteriaCompleted) && !isFullyCompleted;
  const hasNote = Boolean(note.trim());

  const triggerCopied = (key: 'card' | 'demand' | 'criteria') => {
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((current) => (current === key ? null : current));
    }, 1500);
  };

  const handleCopyCard = async () => {
    const lines = [
      `Short Description: ${target.subtopic}`,
      target.event ? `Event / Exercise: ${target.event}` : null,
      `Event-Specific Demand [${demandCompleted ? 'Completed' : 'Unfinished'}]: ${target.demand || '(Not specified)'}`,
      `Observation Criteria [${criteriaCompleted ? 'Completed' : 'Unfinished'}]: ${target.criteria || '(Not specified)'}`,
      target.unit ? `Assessed Unit: ${target.unit}` : null,
      target.warfightingFunction ? `Warfighting Function: ${target.warfightingFunction}` : null,
      hasNote ? `Notes: ${note.trim()}` : null,
    ].filter(Boolean);

    const ok = await copyTextToClipboard(lines.join('\n'));
    if (ok) triggerCopied('card');
  };

  const handleCopyField = async (key: 'demand' | 'criteria', value?: string) => {
    if (!value) return;
    const ok = await copyTextToClipboard(value);
    if (ok) triggerCopied(key);
  };

  const cardBorderColor = isFullyCompleted
    ? '#10b981'
    : isPartiallyCompleted
      ? '#f59e0b'
      : '#38bdf8';

  const statusLabel = isFullyCompleted
    ? 'Completed'
    : isPartiallyCompleted
      ? '1/2 Done'
      : 'Unfinished';

  const statusColors = isFullyCompleted
    ? { bg: 'rgba(16, 185, 129, 0.14)', border: 'rgba(16, 185, 129, 0.45)', text: '#34d399' }
    : isPartiallyCompleted
      ? { bg: 'rgba(245, 158, 11, 0.14)', border: 'rgba(245, 158, 11, 0.45)', text: '#fbbf24' }
      : { bg: 'rgba(148, 163, 184, 0.1)', border: 'rgba(148, 163, 184, 0.35)', text: '#94a3b8' };

  return (
    <article
      style={{
        background: '#020617',
        border: `1px solid ${cardBorderColor}`,
        borderRadius: '8px',
        padding: '0.95rem 1.05rem',
        boxShadow: '0 10px 26px rgba(0, 0, 0, 0.45)',
        color: '#f8fafc',
        fontSize: '0.84rem',
        lineHeight: 1.48,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: '0.65rem',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
        {/* Header: Subtopic (Short Description) + Status + Copy Card */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '0.65rem',
          }}
        >
          <h2
            className="selectable-text"
            style={{
              fontWeight: 700,
              color: '#2dd4bf',
              fontSize: '0.95rem',
              lineHeight: 1.35,
              wordBreak: 'break-word',
            }}
          >
            {target.subtopic}
          </h2>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexShrink: 0 }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
                padding: '0.15rem 0.5rem',
                borderRadius: '999px',
                fontSize: '0.7rem',
                fontWeight: 600,
                background: statusColors.bg,
                border: `1px solid ${statusColors.border}`,
                color: statusColors.text,
                whiteSpace: 'nowrap',
              }}
            >
              {isFullyCompleted ? <CheckCircle2 size={11} /> : <Circle size={11} />}
              {statusLabel}
            </span>

            <button
              type="button"
              onClick={() => onOpenNotes(target.id)}
              title={hasNote ? 'View or edit card notes' : 'Add notes for this card'}
              aria-label={`Open notes for ${target.subtopic}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
                background: hasNote ? 'rgba(45, 212, 191, 0.12)' : '#0f172a',
                border: hasNote ? '1px solid rgba(45, 212, 191, 0.55)' : '1px solid #334155',
                color: hasNote ? '#2dd4bf' : '#94a3b8',
                borderRadius: '5px',
                padding: '0.22rem 0.45rem',
                fontSize: '0.7rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <StickyNote size={12} />
              Notes
            </button>

            <button
              type="button"
              onClick={handleCopyCard}
              title="Copy entire card details"
              aria-label={`Copy card ${target.subtopic}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
                background: '#0f172a',
                border: copiedKey === 'card' ? '1px solid #10b981' : '1px solid #334155',
                color: copiedKey === 'card' ? '#34d399' : '#94a3b8',
                borderRadius: '5px',
                padding: '0.22rem 0.45rem',
                fontSize: '0.7rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {copiedKey === 'card' ? <Check size={12} /> : <Copy size={12} />}
              {copiedKey === 'card' ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        {/* Event / Exercise */}
        {target.event && (
          <div style={{ fontSize: '0.8rem' }}>
            <span style={{ color: '#94a3b8', fontWeight: 600 }}>Event / Exercise: </span>
            <span className="selectable-text" style={{ color: '#e2e8f0' }}>
              {target.event}
            </span>
          </div>
        )}

        {/* Event-Specific Demand with persistent completion checkbox */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.6rem',
            padding: '0.55rem 0.65rem',
            borderRadius: '6px',
            background: demandCompleted
              ? 'rgba(16, 185, 129, 0.07)'
              : 'rgba(15, 23, 42, 0.85)',
            border: demandCompleted
              ? '1px solid rgba(16, 185, 129, 0.35)'
              : '1px solid #1e293b',
          }}
        >
          <input
            type="checkbox"
            className="ldt-checkbox"
            checked={demandCompleted}
            onChange={() => onToggleField(target.id, 'demandCompleted')}
            aria-label={`Mark Event-Specific Demand for ${target.subtopic} as ${
              demandCompleted ? 'unfinished' : 'completed'
            }`}
            style={{ marginTop: '0.15rem' }}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.4rem',
                marginBottom: '0.2rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                <span style={{ color: '#94a3b8', fontWeight: 600, fontSize: '0.78rem' }}>
                  Event-Specific Demand
                </span>
                <span
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: 600,
                    color: demandCompleted ? '#34d399' : '#fbbf24',
                  }}
                >
                  {demandCompleted ? 'Completed' : 'Unfinished'}
                </span>
              </div>
              {target.demand && (
                <button
                  type="button"
                  onClick={() => handleCopyField('demand', target.demand)}
                  title="Copy Event-Specific Demand"
                  aria-label={`Copy Event-Specific Demand for ${target.subtopic}`}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: copiedKey === 'demand' ? '#34d399' : '#64748b',
                    cursor: 'pointer',
                    padding: '0.1rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                >
                  {copiedKey === 'demand' ? <Check size={12} /> : <Copy size={12} />}
                </button>
              )}
            </div>
            <div
              className="selectable-text"
              style={{
                color: target.demand ? '#e2e8f0' : '#64748b',
                fontStyle: target.demand ? 'normal' : 'italic',
                fontSize: '0.82rem',
                wordBreak: 'break-word',
              }}
            >
              {target.demand || 'No Event-Specific Demand provided in CSV.'}
            </div>
          </div>
        </div>

        {/* Observation Criteria with persistent completion checkbox */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.6rem',
            padding: '0.55rem 0.65rem',
            borderRadius: '6px',
            background: criteriaCompleted
              ? 'rgba(16, 185, 129, 0.07)'
              : 'rgba(15, 23, 42, 0.85)',
            border: criteriaCompleted
              ? '1px solid rgba(16, 185, 129, 0.35)'
              : '1px solid #1e293b',
          }}
        >
          <input
            type="checkbox"
            className="ldt-checkbox"
            checked={criteriaCompleted}
            onChange={() => onToggleField(target.id, 'criteriaCompleted')}
            aria-label={`Mark Observation Criteria for ${target.subtopic} as ${
              criteriaCompleted ? 'unfinished' : 'completed'
            }`}
            style={{ marginTop: '0.15rem' }}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.4rem',
                marginBottom: '0.2rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                <span style={{ color: '#94a3b8', fontWeight: 600, fontSize: '0.78rem' }}>
                  Observation Criteria
                </span>
                <span
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: 600,
                    color: criteriaCompleted ? '#34d399' : '#fbbf24',
                  }}
                >
                  {criteriaCompleted ? 'Completed' : 'Unfinished'}
                </span>
              </div>
              {target.criteria && (
                <button
                  type="button"
                  onClick={() => handleCopyField('criteria', target.criteria)}
                  title="Copy Observation Criteria"
                  aria-label={`Copy Observation Criteria for ${target.subtopic}`}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: copiedKey === 'criteria' ? '#34d399' : '#64748b',
                    cursor: 'pointer',
                    padding: '0.1rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                >
                  {copiedKey === 'criteria' ? <Check size={12} /> : <Copy size={12} />}
                </button>
              )}
            </div>
            <div
              className="selectable-text"
              style={{
                color: target.criteria ? '#e2e8f0' : '#64748b',
                fontStyle: target.criteria ? 'normal' : 'italic',
                fontSize: '0.82rem',
                wordBreak: 'break-word',
              }}
            >
              {target.criteria || 'No Observation Criteria provided in CSV.'}
            </div>
          </div>
        </div>
      </div>

      {/* Footer: Assessed Unit & Warfighting Function (matching SubtopicHoverCard layout) */}
      {(target.unit || target.warfightingFunction) && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.85rem',
            paddingTop: '0.5rem',
            borderTop: '1px solid #1e293b',
            fontSize: '0.78rem',
          }}
        >
          {target.unit && (
            <div>
              <span style={{ color: '#94a3b8', fontWeight: 600 }}>Assessed Unit: </span>
              <span className="selectable-text" style={{ color: '#38bdf8' }}>
                {target.unit}
              </span>
            </div>
          )}
          {target.warfightingFunction && (
            <div>
              <span style={{ color: '#94a3b8', fontWeight: 600 }}>WFF: </span>
              <span className="selectable-text" style={{ color: '#38bdf8' }}>
                {target.warfightingFunction}
              </span>
            </div>
          )}
        </div>
      )}
    </article>
  );
};
