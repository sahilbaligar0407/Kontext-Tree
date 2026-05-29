// ─────────────────────────────────────────────────────────────
// SearchOverlay.jsx
// Top-bar overlay with search input and filter buttons.
// ─────────────────────────────────────────────────────────────
import React, { useState } from 'react'

const FILTER_TYPES = ['all', 'folder', 'file', 'feature', 'decision']

export default function SearchOverlay({
  onSearch,
  onFilterChange,
  onFocusDashboard,
  activeFilter,
  focusActive,
}) {
  const [query, setQuery] = useState('')

  function handleChange(e) {
    setQuery(e.target.value)
    onSearch(e.target.value)
  }

  return (
    <div style={styles.overlay}>
      {/* Logo */}
      <div style={styles.logo}>
        <span style={styles.logoAccent}>R</span>Render.ai
        <span style={styles.logoSub}>context tree</span>
      </div>

      {/* Search */}
      <div style={styles.searchWrap}>
        <span style={styles.searchIcon}>⌕</span>
        <input
          style={styles.input}
          type="text"
          placeholder="search nodes, tags, paths…"
          value={query}
          onChange={handleChange}
        />
        {query && (
          <button
            style={styles.clearBtn}
            onClick={() => { setQuery(''); onSearch('') }}
          >
            ✕
          </button>
        )}
      </div>

      {/* Type filters */}
      <div style={styles.filters}>
        {FILTER_TYPES.map(t => (
          <button
            key={t}
            style={{
              ...styles.filterBtn,
              ...(activeFilter === t ? styles.filterBtnActive : {}),
            }}
            onClick={() => onFilterChange(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Focus Dashboard button */}
      <button
        style={{
          ...styles.focusBtn,
          ...(focusActive ? styles.focusBtnActive : {}),
        }}
        onClick={onFocusDashboard}
      >
        {focusActive ? '✦ Dashboard Focus ON' : '◈ Focus Dashboard'}
      </button>
    </div>
  )
}

const styles = {
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 64,
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    padding: '0 20px',
    background: 'rgba(2, 8, 2, 0.88)',
    backdropFilter: 'blur(20px)',
    borderBottom: '1px solid rgba(58, 255, 138, 0.1)',
    zIndex: 200,
    fontFamily: "'Syne', sans-serif",
  },
  logo: {
    fontSize: 16,
    fontWeight: 800,
    color: '#eefff0',
    letterSpacing: '-0.02em',
    whiteSpace: 'nowrap',
    display: 'flex',
    alignItems: 'baseline',
    gap: 6,
    flexShrink: 0,
  },
  logoAccent: {
    color: '#3aff8a',
  },
  logoSub: {
    fontSize: 9,
    fontFamily: "'JetBrains Mono', monospace",
    color: '#447744',
    letterSpacing: '0.1em',
    fontWeight: 400,
  },
  searchWrap: {
    flex: 1,
    maxWidth: 280,
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  searchIcon: {
    position: 'absolute',
    left: 10,
    color: '#447744',
    fontSize: 16,
    pointerEvents: 'none',
  },
  input: {
    width: '100%',
    background: 'rgba(58, 255, 138, 0.04)',
    border: '1px solid rgba(58, 255, 138, 0.18)',
    borderRadius: 6,
    padding: '7px 30px 7px 30px',
    color: '#c8f0d0',
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 12,
    outline: 'none',
    transition: 'border-color 0.2s',
  },
  clearBtn: {
    position: 'absolute',
    right: 8,
    background: 'none',
    border: 'none',
    color: '#447744',
    cursor: 'pointer',
    fontSize: 11,
    padding: '2px 4px',
  },
  filters: {
    display: 'flex',
    gap: 4,
    flexShrink: 0,
  },
  filterBtn: {
    background: 'rgba(58,255,138,0.04)',
    border: '1px solid rgba(58,255,138,0.15)',
    borderRadius: 5,
    color: '#447744',
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 10,
    letterSpacing: '0.08em',
    padding: '5px 10px',
    cursor: 'pointer',
    transition: 'all 0.15s',
    textTransform: 'uppercase',
  },
  filterBtnActive: {
    background: 'rgba(58,255,138,0.14)',
    border: '1px solid rgba(58,255,138,0.5)',
    color: '#3aff8a',
    boxShadow: '0 0 10px rgba(58,255,138,0.15)',
  },
  focusBtn: {
    marginLeft: 'auto',
    background: 'rgba(88,150,255,0.08)',
    border: '1px solid rgba(88,150,255,0.3)',
    borderRadius: 6,
    color: '#8899ff',
    fontFamily: "'Syne', sans-serif",
    fontWeight: 600,
    fontSize: 11,
    letterSpacing: '0.05em',
    padding: '7px 14px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    whiteSpace: 'nowrap',
    flexShrink: 0,
  },
  focusBtnActive: {
    background: 'rgba(88,150,255,0.2)',
    border: '1px solid rgba(88,150,255,0.7)',
    boxShadow: '0 0 16px rgba(88,150,255,0.2)',
    color: '#bbccff',
  },
}
