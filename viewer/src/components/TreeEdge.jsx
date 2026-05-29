import React, { useMemo } from 'react'
import * as THREE from 'three'

const EDGE_STYLES = {
  structural: { opacity: 0.55, dimmedOpacity: 0.1, tube: 0.03 },
  related: { color: '#6688ff', opacity: 0.4, dimmedOpacity: 0.08, tube: 0.018 },
}

function structuralColor(depth) {
  if (depth <= 0) return '#5affaa'
  if (depth <= 2) return '#3aff8a'
  return '#2ad070'
}

export default function TreeEdge({
  fromPos,
  toPos,
  dimmed = false,
  variant = 'structural',
  depth = 0,
}) {
  const style = EDGE_STYLES[variant] || EDGE_STYLES.structural
  const color =
    variant === 'related' ? style.color : structuralColor(depth)

  const geometry = useMemo(() => {
    const start = new THREE.Vector3(...fromPos)
    const end = new THREE.Vector3(...toPos)
    const mid = start.clone().add(end).multiplyScalar(0.5)
    if (variant === 'related') {
      const dist = start.distanceTo(end)
      mid.y -= Math.min(dist * 0.12, 2)
    }
    const curve =
      variant === 'related'
        ? new THREE.QuadraticBezierCurve3(start, mid, end)
        : new THREE.LineCurve3(start, end)
    return new THREE.TubeGeometry(curve, 24, style.tube, 6, false)
  }, [fromPos, toPos, variant, style.tube])

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial
        color={dimmed ? '#1a2a1a' : color}
        emissive={dimmed ? '#000000' : color}
        emissiveIntensity={dimmed ? 0 : 0.7}
        transparent
        opacity={dimmed ? style.dimmedOpacity : style.opacity}
        roughness={0.25}
        metalness={0.25}
      />
    </mesh>
  )
}
