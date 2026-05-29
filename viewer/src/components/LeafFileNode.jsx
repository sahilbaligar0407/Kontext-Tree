import React, { useRef, useMemo, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function buildLeafGeometry() {
  const points = []
  for (let i = 0; i <= 12; i++) {
    const t = i / 12
    const angle = t * Math.PI
    const x = Math.sin(angle) * 0.28 * (1 - t * 0.4)
    const y = 0.5 - t * 1.0
    points.push(new THREE.Vector2(x, y))
  }
  const geo = new THREE.LatheGeometry(points, 8)
  geo.scale(1, 1, 0.25)
  return geo
}

const MEMORY_COLORS = {
  hot: { base: '#ffcc00', emissive: '#ff9900', emissiveIntensity: 2.5 },
  warm: { base: '#6655ff', emissive: '#4433cc', emissiveIntensity: 1.8 },
  cold: { base: '#2a4030', emissive: '#152818', emissiveIntensity: 0.35 },
  none: { base: '#2eff88', emissive: '#00dd55', emissiveIntensity: 1.4 },
}

export default function LeafFileNode({
  node,
  memoryState = 'none',
  isSelected = false,
  isHovered: externalHovered = false,
  onClick,
  onHover,
}) {
  const meshRef = useRef()
  const [hovered, setHovered] = useState(false)
  const isActive = hovered || externalHovered

  const leafGeo = useMemo(() => buildLeafGeometry(), [])
  const colorConfig = MEMORY_COLORS[memoryState] || MEMORY_COLORS.none

  useFrame((state) => {
    if (!meshRef.current) return
    meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.4 + node.id.length) * 0.3
    const targetScale = isSelected ? 1.4 : isActive ? 1.2 : 1.0
    meshRef.current.scale.lerp(
      new THREE.Vector3(targetScale, targetScale, targetScale),
      0.08,
    )
  })

  const intensity =
    isSelected
      ? colorConfig.emissiveIntensity * 1.8
      : isActive
        ? colorConfig.emissiveIntensity * 1.4
        : colorConfig.emissiveIntensity + node.importance * 0.4

  return (
    <group position={node.position}>
      <mesh
        ref={meshRef}
        geometry={leafGeo}
        onClick={(e) => { e.stopPropagation(); onClick(node) }}
        onPointerEnter={(e) => { e.stopPropagation(); setHovered(true); onHover(node) }}
        onPointerLeave={(e) => { e.stopPropagation(); setHovered(false); onHover(null) }}
        castShadow
      >
        <meshPhysicalMaterial
          color={colorConfig.base}
          emissive={colorConfig.emissive}
          emissiveIntensity={intensity}
          roughness={0.25}
          metalness={0.15}
          clearcoat={0.5}
          transparent
          opacity={memoryState === 'cold' ? 0.5 : 0.95}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh position={[0, -0.6, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.5, 4]} />
        <meshStandardMaterial
          color={colorConfig.emissive}
          emissive={colorConfig.emissive}
          emissiveIntensity={0.6}
          transparent
          opacity={memoryState === 'cold' ? 0.35 : 0.75}
        />
      </mesh>
    </group>
  )
}
