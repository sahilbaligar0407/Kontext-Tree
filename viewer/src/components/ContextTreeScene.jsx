import React, { useMemo } from 'react'
import { Stars, Grid, Environment } from '@react-three/drei'
import TreeNode from './TreeNode.jsx'
import LeafFileNode from './LeafFileNode.jsx'
import TreeEdge from './TreeEdge.jsx'

export default function ContextTreeScene({
  nodeMap,
  edges,
  bounds,
  selectedNode,
  hoveredNode,
  searchHighlights,
  filterType,
  memoryMap,
  focusActive = false,
  onNodeClick,
  onNodeHover,
}) {
  const allNodes = useMemo(() => Object.values(nodeMap), [nodeMap])
  const gridY = (bounds?.minY ?? -8) - 2

  function isVisible(node) {
    if (filterType === 'all') return true
    return node.type === filterType
  }

  const hasSearch = searchHighlights && searchHighlights.size > 0

  function resolveMemory(nodeId, isSearchMatch) {
    if (!isSearchMatch) return 'cold'
    if (focusActive) return memoryMap[nodeId] ?? 'cold'
    return 'none'
  }

  return (
    <>
      <Environment preset="night" environmentIntensity={0.35} />

      <Stars radius={120} depth={80} count={1800} factor={3} saturation={0.12} fade speed={0.25} />

      <Grid
        position={[bounds?.center?.[0] ?? 0, gridY, bounds?.center?.[2] ?? 0]}
        args={[80, 80]}
        cellSize={1}
        cellThickness={0.4}
        cellColor="#0a2818"
        sectionSize={4}
        sectionThickness={0.8}
        sectionColor="#1a5030"
        fadeDistance={55}
        fadeStrength={1.2}
        infiniteGrid
      />

      <ambientLight intensity={0.18} color="#1a3a2a" />
      <directionalLight
        position={[12, 18, 8]}
        intensity={0.7}
        color="#aaffcc"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[0, 10, 0]} intensity={2} color="#4aeaa0" distance={45} decay={2} />
      <pointLight position={[-12, 4, -6]} intensity={1} color="#4466ff" distance={35} decay={2} />
      <pointLight position={[12, 4, 6]} intensity={0.8} color="#ff6622" distance={35} decay={2} />

      {edges.map((edge) => {
        const fromNode = nodeMap[edge.from]
        const toNode = nodeMap[edge.to]
        if (!fromNode || !toNode) return null

        const fromVisible = isVisible(fromNode)
        const toVisible = isVisible(toNode)
        if (!fromVisible || !toVisible) return null

        const fromMatch = !hasSearch || searchHighlights.has(edge.from)
        const toMatch = !hasSearch || searchHighlights.has(edge.to)
        const dimmed = !fromMatch && !toMatch

        return (
          <TreeEdge
            key={`${edge.from}-${edge.to}-${edge.kind || 'structural'}`}
            fromPos={fromNode.position}
            toPos={toNode.position}
            dimmed={dimmed}
            variant={edge.kind === 'related' ? 'related' : 'structural'}
            depth={Math.min(fromNode.depth ?? 0, toNode.depth ?? 0)}
          />
        )
      })}

      {allNodes.map((node) => {
        if (!isVisible(node)) return null

        const isSearchMatch = !hasSearch || searchHighlights.has(node.id)
        const effectiveMemory = resolveMemory(node.id, isSearchMatch)

        const commonProps = {
          key: node.id,
          node,
          memoryState: effectiveMemory,
          isSelected: selectedNode?.id === node.id,
          isHovered: hoveredNode?.id === node.id,
          onClick: onNodeClick,
          onHover: onNodeHover,
        }

        if (node.type === 'file' || node.type === 'asset') {
          return <LeafFileNode {...commonProps} />
        }

        return <TreeNode {...commonProps} />
      })}
    </>
  )
}
