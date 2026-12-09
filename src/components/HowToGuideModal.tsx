import React, { useEffect } from 'react';
import { HelpCircle, X } from 'lucide-react';

interface HowToGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HowToGuideModal: React.FC<HowToGuideModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sectionTitleStyle: React.CSSProperties = {
    fontSize: '0.95rem',
    fontWeight: 700,
    color: '#38bdf8',
    marginBottom: '0.5rem',
    marginTop: '1.15rem',
  };

  const bodyTextStyle: React.CSSProperties = {
    fontSize: '0.84rem',
    color: '#cbd5e1',
    lineHeight: 1.55,
  };

  const cardStyle: React.CSSProperties = {
    background: '#0f172a',
    border: '1px solid #334155',
    borderRadius: '8px',
    padding: '0.85rem 1rem',
    marginTop: '0.5rem',
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="howToGuideModalTitle"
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
          maxWidth: '780px',
          maxHeight: '85vh',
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
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '1rem 1.25rem',
            borderBottom: '1px solid #334155',
            background: '#0f172a',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <HelpCircle size={18} color="#38bdf8" />
            <h2 id="howToGuideModalTitle" style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc' }}>
              Learning Demand Targets — How To Guide
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close How To Guide"
            title="Close"
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              padding: '0.25rem',
              display: 'inline-flex',
              alignItems: 'center',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div style={{ padding: '1.15rem 1.35rem', overflowY: 'auto' }}>
          <p style={bodyTextStyle}>
            <strong style={{ color: '#f8fafc' }}>Learning Demand Targets</strong> converts a 2.13-compatible Learning
            Demands CSV into a searchable, filterable grid of cards modeled after the{' '}
            <code style={{ color: '#2dd4bf' }}>SubtopicHoverCard</code> layout:
          </p>
          <ul
            style={{
              ...bodyTextStyle,
              paddingLeft: '1.25rem',
              marginTop: '0.45rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.25rem',
            }}
          >
            <li>
              <strong style={{ color: '#f8fafc' }}>Selectable &amp; Copyable:</strong> Highlight any text directly for
              copying without accidentally toggling checkboxes, or use one-click Copy buttons.
            </li>
            <li>
              <strong style={{ color: '#f8fafc' }}>Dual Progress Checkboxes:</strong> Independently track{' '}
              <strong style={{ color: '#e2e8f0' }}>Event-Specific Demand</strong> and{' '}
              <strong style={{ color: '#e2e8f0' }}>Observation Criteria</strong> as{' '}
              <span style={{ color: '#34d399', fontWeight: 600 }}>Completed</span> or{' '}
              <span style={{ color: '#fbbf24', fontWeight: 600 }}>Unfinished</span>.
            </li>
            <li>
              <strong style={{ color: '#f8fafc' }}>Persistent Browser Storage:</strong> Cards and checkbox statuses
              save automatically so closing and reopening your browser restores your exact state.
            </li>
          </ul>

          {/* Step 1 */}
          <h3 style={sectionTitleStyle}>Step 1: Import a Learning Demands CSV</h3>
          <div style={cardStyle}>
            <ul style={{ ...bodyTextStyle, paddingLeft: '1.2rem', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
              <li>
                <strong style={{ color: '#f8fafc' }}>Import CSV / Drag &amp; Drop:</strong> Click{' '}
                <strong style={{ color: '#38bdf8' }}>Import CSV</strong> to browse for a{' '}
                <code style={{ color: '#cbd5e1' }}>.csv</code> file, or drag and drop one directly onto the import panel.
              </li>
              <li>
                <strong style={{ color: '#f8fafc' }}>Paste CSV / Load Sample:</strong> Click{' '}
                <strong style={{ color: '#cbd5e1' }}>Paste CSV</strong> to paste raw CSV text with headers, or click{' '}
                <strong style={{ color: '#2dd4bf' }}>Load Sample</strong> to preview 4 example cards immediately.
              </li>
              <li>
                <strong style={{ color: '#f8fafc' }}>Replace vs. Append:</strong> When cards are already loaded, choose{' '}
                <strong style={{ color: '#38bdf8' }}>Replace</strong> (swaps the deck while retaining saved checkbox
                progress for matching rows) or <strong style={{ color: '#38bdf8' }}>Append</strong> (merges new rows).
              </li>
              <li>
                <strong style={{ color: '#f8fafc' }}>Supported Columns:</strong>{' '}
                <code style={{ color: '#2dd4bf' }}>Short Description</code> (required),{' '}
                <code style={{ color: '#cbd5e1' }}>Event / Exercise</code>,{' '}
                <code style={{ color: '#cbd5e1' }}>Event-Specific Demand</code>,{' '}
                <code style={{ color: '#cbd5e1' }}>Observation Criteria</code>,{' '}
                <code style={{ color: '#cbd5e1' }}>Assessed Unit</code>, and{' '}
                <code style={{ color: '#cbd5e1' }}>Warfighting Function</code>. Quoted commas are preserved and extra
                columns are automatically dropped.
              </li>
            </ul>
            <pre
              style={{
                marginTop: '0.65rem',
                padding: '0.6rem 0.75rem',
                background: '#020617',
                border: '1px solid #334155',
                borderRadius: '6px',
                fontSize: '0.72rem',
                color: '#94a3b8',
                overflowX: 'auto',
                lineHeight: 1.4,
              }}
            >
{`Short Description,Event / Exercise,Event-Specific Demand,Observation Criteria,Assessed Unit,Warfighting Function
"Satellite Relay Setup, Primary Link",Exercise Iron Compass,"Did the team establish primary SATCOM link within 15 minutes, including backup power?","Link verified green on network status log, generator load confirmed",3rd Signal Detachment,Command and Control`}
            </pre>
          </div>

          {/* Step 2 */}
          <h3 style={sectionTitleStyle}>Step 2: Select, Copy &amp; Track Completion Checkboxes</h3>
          <div style={cardStyle}>
            <ul style={{ ...bodyTextStyle, paddingLeft: '1.2rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <li>
                <strong style={{ color: '#f8fafc' }}>Copy Text Freely:</strong> Drag-select any text on a card and copy
                with <code style={{ color: '#cbd5e1' }}>Ctrl + C</code>, use the card&apos;s{' '}
                <strong style={{ color: '#cbd5e1' }}>Copy</strong> button to copy the whole card summary, or click the
                small copy icon inside an individual Demand or Criteria box.
              </li>
              <li>
                <strong style={{ color: '#f8fafc' }}>Card Notes Pop-Up:</strong> Click{' '}
                <strong style={{ color: '#2dd4bf' }}>Notes</strong> on any card to open its dedicated notes editor.
                Type or paste notes directly (auto-saved with the card across browser restarts until cards are cleared),
                and use <strong style={{ color: '#38bdf8' }}>Copy Notes</strong> inside the pop-up to copy them anytime.
              </li>
              <li>
                <strong style={{ color: '#f8fafc' }}>Checkboxes &amp; Card Status Badges:</strong> Check off{' '}
                <strong style={{ color: '#e2e8f0' }}>Event-Specific Demand</strong> and{' '}
                <strong style={{ color: '#e2e8f0' }}>Observation Criteria</strong> independently:
                <ul style={{ paddingLeft: '1.1rem', marginTop: '0.25rem', display: 'flex', flexDirection: 'column', gap: '0.18rem' }}>
                  <li>
                    <strong style={{ color: '#38bdf8' }}>Unfinished</strong> (Cyan border): 0 of 2 checkboxes checked
                  </li>
                  <li>
                    <strong style={{ color: '#fbbf24' }}>1/2 Done</strong> (Amber border): 1 of 2 checkboxes checked
                  </li>
                  <li>
                    <strong style={{ color: '#34d399' }}>Completed</strong> (Emerald border): Both checkboxes checked
                  </li>
                </ul>
              </li>
            </ul>
          </div>

          {/* Step 3 */}
          <h3 style={sectionTitleStyle}>Step 3: Filter, Persist &amp; Export Progress</h3>
          <div style={cardStyle}>
            <ul style={{ ...bodyTextStyle, paddingLeft: '1.2rem', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
              <li>
                <strong style={{ color: '#f8fafc' }}>Filter &amp; Search:</strong> Switch between{' '}
                <strong style={{ color: '#38bdf8' }}>All</strong>,{' '}
                <strong style={{ color: '#fbbf24' }}>Unfinished</strong>, and{' '}
                <strong style={{ color: '#34d399' }}>Completed</strong> tabs, search across all fields, or filter by{' '}
                <strong style={{ color: '#e2e8f0' }}>Event / Exercise</strong>,{' '}
                <strong style={{ color: '#e2e8f0' }}>Assessed Unit</strong>, and{' '}
                <strong style={{ color: '#e2e8f0' }}>Warfighting Function</strong>.
              </li>
              <li>
                <strong style={{ color: '#f8fafc' }}>Export CSV &amp; Export Filtered:</strong>{' '}
                <code style={{ color: '#38bdf8' }}>Export CSV</code> downloads the entire deck as{' '}
                <code style={{ color: '#38bdf8' }}>&lt;SourceName&gt;_progress.csv</code>.{' '}
                <code style={{ color: '#2dd4bf' }}>Export Filtered (N)</code> exports only the currently visible cards prefixed by date and Event / Exercise ({' '}
                <code style={{ color: '#2dd4bf' }}>YYYY-MM-DD_&lt;Event&gt;_&lt;SourceName&gt;_filtered.csv</code>).
                Both preserve all 6 core columns plus <code style={{ color: '#38bdf8' }}>Demand Completed</code>,{' '}
                <code style={{ color: '#38bdf8' }}>Criteria Completed</code>, and <code style={{ color: '#38bdf8' }}>Notes</code>.
              </li>
              <li>
                <strong style={{ color: '#f8fafc' }}>Reset Checks / Clear Cards:</strong> Reset active checkboxes back to
                Unfinished or clear all loaded cards, checkboxes, and notes after confirmation.
              </li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '0.75rem 1.25rem',
            borderTop: '1px solid #334155',
            background: '#0f172a',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              background: '#0284c7',
              border: '1px solid #38bdf8',
              color: '#ffffff',
              borderRadius: '6px',
              padding: '0.45rem 1rem',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};
