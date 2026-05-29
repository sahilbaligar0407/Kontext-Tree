// ─────────────────────────────────────────────────────────────
// InfoPanel.jsx
// Right-side panel that shows selected node details.
// Pure DOM overlay (outside the Canvas).
// ─────────────────────────────────────────────────────────────
import React from 'react'

// Compute a human-readable memory label
function getMemoryLabel(node, memoryState) {
  if (memoryState === 'hot') return '🔥 Hot Memory'
  if (memoryState === 'warm') return '💜 Warm / Focus-Ring Memory'
  if (memoryState === 'cold') return '🧊 Cold Memory'
  const imp = node.importance || 0
  if (imp >= 9) return '🔥 Hot Memory'
  if (imp >= 6) return '💜 Warm Memory'
  return '🧊 Cold Memory'
}

const TYPE_BADGE = {
  project:  { label: 'PROJECT', color: '#88aaff' },
  folder:   { label: 'FOLDER',  color: '#3399dd' },
  file:     { label: 'FILE',    color: '#33dd88' },
  feature:  { label: 'FEATURE', color: '#ffcc55' },
  decision: { label: 'DECISION',color: '#ff77aa' },
}

export default function InfoPanel({ node, memoryState, nodeMap, onClose }) {
  if (!node) return null
  const badge = TYPE_BADGE[node.type] || TYPE_BADGE.folder
  const memLabel = getMemoryLabel(node, memoryState)

  return (
    <div style={styles.panel}>
      {/* Header */}
      <div style={styles.header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ ...styles.badge, borderColor: badge.color, color: badge.color }}>
            {badge.label}
          </span>
          <span style={styles.nodeName}>{node.name}</span>
        </div>
        <button onClick={onClose} style={styles.closeBtn}>✕</button>
      </div>

      {/* Memory state */}
      <div style={{ ...styles.memTag, color: memoryState === 'hot' ? '#ffcc00' : memoryState === 'warm' ? '#9977ff' : '#556655' }}>
        {memLabel}
      </div>

      <div style={styles.divider} />

      {/* Path */}
      {node.path && (
        <div style={styles.fieldGroup}>
          <span style={styles.label}>PATH</span>
          <span style={styles.mono}>{node.path}</span>
        </div>
      )}

      {/* Summary */}
      <div style={styles.fieldGroup}>
        <span style={styles.label}>SUMMARY</span>
        <p style={styles.summary}>{node.summary}</p>
      </div>

      {/* Importance */}
      <div style={styles.fieldGroup}>
        <span style={styles.label}>IMPORTANCE</span>
        <div style={styles.importanceBar}>
          {Array.from({ length: 10 }).map((_, i) => (
            <div
              key={i}
              style={{
                ...styles.importanceDot,
                background: i < node.importance
                  ? (node.importance >= 9 ? '#ffcc00' : '#3aff8a')
                  : '#1a2a1a',
                boxShadow: i < node.importance
                  ? `0 0 6px ${node.importance >= 9 ? '#ffcc00' : '#3aff8a'}`
                  : 'none',
              }}
            />
          ))}
          <span style={{ marginLeft: 8, color: '#66aa66', fontSize: 12 }}>
            {node.importance}/10
          </span>
        </div>
      </div>

      {/* Tags */}
      {node.tags?.length > 0 && (
        <div style={styles.fieldGroup}>
          <span style={styles.label}>TAGS</span>
          <div style={styles.tagWrap}>
            {node.tags.map(tag => (
              <span key={tag} style={styles.tag}>{tag}</span>
            ))}
          </div>
        </div>
      )}

      {/* Related nodes */}
      {node.related_nodes?.length > 0 && (
        <div style={styles.fieldGroup}>
          <span style={styles.label}>RELATED NODES</span>
          <div style={styles.tagWrap}>
            {node.related_nodes.map(rid => {
              const rel = nodeMap[rid]
              return (
                <span key={rid} style={styles.relatedTag}>
                  {rel ? rel.name : rid}
                </span>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Styles ──────────────────────────────────────────────────
const styles = {
  panel: {
    position: 'absolute',
    top: 80,
    right: 0,
    width: 320,
    maxHeight: 'calc(100vh - 100px)',
    overflowY: 'auto',
    background: 'rgba(4, 12, 4, 0.92)',
    backdropFilter: 'blur(20px)',
    borderLeft: '1px solid rgba(58, 255, 138, 0.15)',
    borderTop: '1px solid rgba(58, 255, 138, 0.1)',
    borderBottom: '1px solid rgba(58, 255, 138, 0.08)',
    padding: '20px 22px',
    fontFamily: "'Syne', sans-serif",
    color: '#c8f0d0',
    zIndex: 100,
    scrollbarWidth: 'thin',
    scrollbarColor: '#1a3a1a transparent',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  nodeName: {
    fontSize: 17,
    fontWeight: 700,
    color: '#eefff0',
    letterSpacing: '-0.01em',
  },
  badge: {
    fontSize: 9,
    fontFamily: "'JetBrains Mono', monospace",
    fontWeight: 500,
    letterSpacing: '0.12em',
    border: '1px solid',
    borderRadius: 3,
    padding: '2px 6px',
    flexShrink: 0,
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: '#447744',
    fontSize: 14,
    cursor: 'pointer',
    padding: '2px 4px',
    flexShrink: 0,
  },
  memTag: {
    fontSize: 11,
    fontFamily: "'JetBrains Mono', monospace",
    letterSpacing: '0.05em',
    marginBottom: 12,
  },
  divider: {
    height: 1,
    background: 'linear-gradient(to right, rgba(58,255,138,0.2), transparent)',
    marginBottom: 16,
  },
  fieldGroup: {
    marginBottom: 16,
  },
  label: {
    display: 'block',
    fontSize: 9,
    fontFamily: "'JetBrains Mono', monospace",
    letterSpacing: '0.15em',
    color: '#447744',
    marginBottom: 5,
  },
  mono: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 11,
    color: '#66cc88',
    wordBreak: 'break-all',
  },
  summary: {
    fontSize: 13,
    lineHeight: 1.6,
    color: '#aaccaa',
  },
  importanceBar: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    flexWrap: 'wrap',
  },
  importanceDot: {
    width: 10,
    height: 10,
    borderRadius: '50%',
    transition: 'all 0.2s',
  },
  tagWrap: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 5,
  },
  tag: {
    fontSize: 10,
    fontFamily: "'JetBrains Mono', monospace",
    background: 'rgba(58, 255, 138, 0.08)',
    border: '1px solid rgba(58, 255, 138, 0.2)',
    borderRadius: 4,
    padding: '2px 8px',
    color: '#66cc88',
  },
  relatedTag: {
    fontSize: 10,
    fontFamily: "'JetBrains Mono', monospace",
    background: 'rgba(88, 150, 255, 0.08)',
    border: '1px solid rgba(88, 150, 255, 0.25)',
    borderRadius: 4,
    padding: '2px 8px',
    color: '#8899ff',
  },
}
