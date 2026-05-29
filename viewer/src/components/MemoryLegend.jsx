// ─────────────────────────────────────────────────────────────
// MemoryLegend.jsx
// Bottom-left legend explaining memory and node color codes.
// ─────────────────────────────────────────────────────────────
import React from 'react'

const ITEMS = [
  { color: '#ffcc00', glow: '#ff9900', label: 'Hot Memory' },
  { color: '#9977ff', glow: '#5533cc', label: 'Warm / Focus-Ring' },
  { color: '#334433', glow: '#1a2e1a', label: 'Cold Memory' },
  { color: '#1eff7a', glow: '#00cc44', label: 'File Leaf' },
  { color: '#88aaff', glow: '#3366cc', label: 'Folder / Node' },
  { color: '#3aff8a', glow: '#3aff8a', label: 'Tree branch (parent→child)' },
  { color: '#6688ff', glow: '#6688ff', label: 'Related link (cross-branch)' },
]

export default function MemoryLegend() {
  return (
    <div style={styles.legend}>
      <div style={styles.title}>Memory State</div>
      {ITEMS.map(item => (
        <div key={item.label} style={styles.row}>
          <div style={{
            ...styles.dot,
            background: item.color,
            boxShadow: `0 0 8px ${item.glow}`,
          }} />
          <span style={styles.label}>{item.label}</span>
        </div>
      ))}
    </div>
  )
}

const styles = {
  legend: {
    position: 'absolute',
    bottom: 24,
    left: 20,
    background: 'rgba(2, 8, 2, 0.82)',
    backdropFilter: 'blur(12px)',
    border: '1px solid rgba(58, 255, 138, 0.1)',
    borderRadius: 8,
    padding: '12px 16px',
    fontFamily: "'JetBrains Mono', monospace",
    zIndex: 100,
    minWidth: 170,
  },
  title: {
    fontSize: 9,
    letterSpacing: '0.15em',
    color: '#447744',
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginBottom: 7,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: '50%',
    flexShrink: 0,
  },
  label: {
    fontSize: 10,
    color: '#88aa88',
    letterSpacing: '0.02em',
  },
}
