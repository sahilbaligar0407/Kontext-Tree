import React, { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const TYPE_COLORS = {
  project: { base: '#eef4ff', emissive: '#88aaff', radius: 0.55 },
  folder: { base: '#7ec8ff', emissive: '#2288dd', radius: 0.36 },
  collapsed_folder: { base: '#667788', emissive: '#445566', radius: 0.28 },
  feature: { base: '#ffdd66', emissive: '#dd9900', radius: 0.32 },
  decision: { base: '#ff88bb', emissive: '#cc3377', radius: 0.26 },
  design_rule: { base: '#ff88bb', emissive: '#cc3377', radius: 0.26 },
  config: { base: '#b8a8ff', emissive: '#7766cc', radius: 0.26 },
  default: { base: '#66ffbb', emissive: '#00cc66', radius: 0.28 },
}

const MEMORY_COLORS = {
  hot: { base: '#ffdd44', emissive: '#ff9900' },
  warm: { base: '#9977ff', emissive: '#5533cc' },
  cold: { base: '#334433', emissive: '#1a2a1a' },
}

export default function TreeNode({
  node,
  memoryState = 'none',
  isSelected = false,
  isHovered: externalHovered = false,
  onClick,
  onHover,
}) {
  const meshRef = useRef()
  const glowRef = useRef()
  const [hovered, setHovered] = useState(false)
  const isActive = hovered || externalHovered

  const typeConfig = TYPE_COLORS[node.type] || TYPE_COLORS.default
  const memConfig = MEMORY_COLORS[memoryState]

  const baseColor = memConfig && memoryState !== 'none' ? memConfig.base : typeConfig.base
  const emissColor = memConfig && memoryState !== 'none' ? memConfig.emissive : typeConfig.emissive
  const radius = typeConfig.radius * (0.9 + node.importance * 0.35)

  const baseIntensity =
    memoryState === 'none' ? 1.2 + node.importance * 0.5 : node.importance * 1.8 + 0.3
  const intensity = isSelected
    ? baseIntensity * 2
    : isActive
      ? baseIntensity * 1.6
      : memoryState === 'cold'
        ? 0.28
        : baseIntensity

  useFrame((state) => {
    if (!meshRef.current) return
    meshRef.current.rotation.y += 0.002
    const targetScale = isSelected ? 1.3 : isActive ? 1.15 : 1.0
    meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1)
    if (glowRef.current) {
      const pulse = 1.0 + Math.sin(state.clock.elapsedTime * 1.5) * 0.05
      glowRef.current.scale.set(pulse, pulse, pulse)
    }
  })

  return (
    <group position={node.position}>
      <mesh
        ref={meshRef}
        onClick={(e) => { e.stopPropagation(); onClick(node) }}
        onPointerEnter={(e) => { e.stopPropagation(); setHovered(true); onHover(node) }}
        onPointerLeave={(e) => { e.stopPropagation(); setHovered(false); onHover(null) }}
        castShadow
        receiveShadow
      >
        <sphereGeometry args={[radius, 32, 32]} />
        <meshPhysicalMaterial
          color={baseColor}
          emissive={emissColor}
          emissiveIntensity={intensity}
          roughness={0.12}
          metalness={0.55}
          clearcoat={0.85}
          clearcoatRoughness={0.15}
          transparent
          opacity={memoryState === 'cold' ? 0.45 : 1.0}
        />
      </mesh>

      <mesh ref={glowRef}>
        <sphereGeometry args={[radius * 1.6, 16, 16]} />
        <meshStandardMaterial
          color={emissColor}
          emissive={emissColor}
          emissiveIntensity={intensity * 0.35}
          transparent
          opacity={memoryState === 'cold' ? 0.06 : isActive || isSelected ? 0.22 : 0.12}
          depthWrite={false}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  )
}
