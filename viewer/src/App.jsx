import React, { useState, useMemo, useCallback, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'

import { loadContextTree } from './data/loadContextTree.js'
import ContextTreeScene from './components/ContextTreeScene.jsx'
import InfoPanel from './components/InfoPanel.jsx'
import SearchOverlay from './components/SearchOverlay.jsx'
import MemoryLegend from './components/MemoryLegend.jsx'
import CameraRig from './components/CameraRig.jsx'
import PostProcessing from './components/PostProcessing.jsx'

const DASHBOARD_FOCUS = {
  hot: new Set([
    'file_frontend_src_pages_Dashboard_tsx',
    'feature_dashboard',
  ]),
  warm: new Set([
    'file_frontend_src_components_ProjectCard_tsx',
    'file_frontend_src_hooks_useProjects_ts',
    'file_server_src_routes_projects_ts',
    'folder_frontend_src_pages',
    'folder_frontend_src_components',
  ]),
}

export default function App() {
  const [treeData, setTreeData] = useState(null)
  const [loadError, setLoadError] = useState(null)
  const [selectedNode, setSelectedNode] = useState(null)
  const [hoveredNode, setHoveredNode] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [focusActive, setFocusActive] = useState(false)

  useEffect(() => {
    loadContextTree()
      .then(setTreeData)
      .catch((err) => setLoadError(err.message))
  }, [])

  const nodeMap = treeData?.nodeMap ?? {}

  const searchHighlights = useMemo(() => {
    if (!searchQuery.trim()) return new Set()
    const q = searchQuery.toLowerCase()
    const matches = new Set()
    Object.values(nodeMap).forEach((node) => {
      const haystack = [
        node.name, node.path, node.summary,
        ...(node.tags || []),
        node.type,
      ].join(' ').toLowerCase()
      if (haystack.includes(q)) matches.add(node.id)
    })
    return matches
  }, [searchQuery, nodeMap])

  const memoryMap = useMemo(() => {
    if (!focusActive) return {}
    const map = {}
    Object.keys(nodeMap).forEach((id) => {
      if (DASHBOARD_FOCUS.hot.has(id)) map[id] = 'hot'
      else if (DASHBOARD_FOCUS.warm.has(id)) map[id] = 'warm'
      else map[id] = 'cold'
    })
    return map
  }, [focusActive, nodeMap])

  const handleNodeClick = useCallback((node) => {
    setSelectedNode((prev) => (prev?.id === node.id ? null : node))
  }, [])

  const handleNodeHover = useCallback((node) => setHoveredNode(node), [])
  const handleSearch = useCallback((q) => setSearchQuery(q), [])
  const handleFilterChange = useCallback((type) => setFilterType(type), [])
  const handleFocusDashboard = useCallback(() => setFocusActive((p) => !p), [])
  const handleClosePanel = useCallback(() => setSelectedNode(null), [])

  if (loadError) {
    return (
      <div style={errorStyle}>
        <h1>RepoMind Viewer</h1>
        <p>{loadError}</p>
        <code>npm run setup</code>
      </div>
    )
  }

  if (!treeData) {
    return (
      <div style={loadingStyle}>
        <div style={spinnerStyle} />
        <p>Loading context tree…</p>
      </div>
    )
  }

  const bounds = treeData.bounds

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', background: '#000408' }}>
      <Canvas
        camera={{ position: [0, 4, 22], fov: 50, near: 0.1, far: 500 }}
        gl={{ antialias: true, alpha: false, toneMappingExposure: 1.1 }}
        style={{ background: 'radial-gradient(ellipse at center, #030d08 0%, #000204 100%)' }}
        shadows
      >
        <fog attach="fog" args={['#000204', 35, 90]} />
        <color attach="background" args={['#000204']} />

        <CameraRig bounds={bounds} />

        <OrbitControls
          enablePan
          enableZoom
          enableRotate
          minDistance={4}
          maxDistance={80}
          target={bounds.center}
          dampingFactor={0.06}
          enableDamping
        />

        <ContextTreeScene
          nodeMap={nodeMap}
          edges={treeData.edges}
          bounds={bounds}
          selectedNode={selectedNode}
          hoveredNode={hoveredNode}
          searchHighlights={searchHighlights}
          filterType={filterType}
          memoryMap={memoryMap}
          focusActive={focusActive}
          onNodeClick={handleNodeClick}
          onNodeHover={handleNodeHover}
        />

        <PostProcessing />
      </Canvas>

      <SearchOverlay
        onSearch={handleSearch}
        onFilterChange={handleFilterChange}
        onFocusDashboard={handleFocusDashboard}
        activeFilter={filterType}
        focusActive={focusActive}
      />

      <InfoPanel
        node={selectedNode}
        memoryState={memoryMap[selectedNode?.id] || selectedNode?.memoryTier || 'none'}
        nodeMap={nodeMap}
        onClose={handleClosePanel}
      />

      <MemoryLegend />

      {hoveredNode && !selectedNode && (
        <div style={tooltipStyle}>
          <span style={{ color: '#3aff8a', fontWeight: 700 }}>{hoveredNode.name}</span>
          <span style={{ color: '#447744', fontSize: 10, marginLeft: 8, fontFamily: "'JetBrains Mono', monospace" }}>
            {hoveredNode.type}
          </span>
        </div>
      )}

      <div style={hintStyle}>
        drag to orbit · scroll to zoom · click a node · RepoMind sample-repo
      </div>
    </div>
  )
}

const errorStyle = {
  width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column',
  alignItems: 'center', justifyContent: 'center', background: '#000408',
  color: '#c8f0d0', fontFamily: "'Syne', sans-serif", gap: 16,
}
const loadingStyle = { ...errorStyle, gap: 24 }
const spinnerStyle = {
  width: 40, height: 40, border: '3px solid #1a3a2a',
  borderTopColor: '#3aff8a', borderRadius: '50%',
  animation: 'spin 0.8s linear infinite',
}
const tooltipStyle = {
  position: 'absolute', bottom: 70, left: '50%', transform: 'translateX(-50%)',
  background: 'rgba(2, 10, 4, 0.88)', border: '1px solid rgba(58,255,138,0.25)',
  borderRadius: 6, padding: '6px 14px', fontFamily: "'Syne', sans-serif",
  fontSize: 13, color: '#c8f0d0', pointerEvents: 'none', backdropFilter: 'blur(10px)', zIndex: 150,
}
const hintStyle = {
  position: 'absolute', bottom: 24, left: '50%', transform: 'translateX(-50%)',
  fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: '#223322',
  letterSpacing: '0.1em', pointerEvents: 'none', zIndex: 50,
}
