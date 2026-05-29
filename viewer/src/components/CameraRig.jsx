import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'

export default function CameraRig({ bounds }) {
  const { camera } = useThree()
  const center = bounds?.center ?? [0, 0, 0]
  const radius = bounds?.radius ?? 12

  useEffect(() => {
    const [cx, cy, cz] = center
    const elev = radius * 0.85
    const back = radius * 1.6
    camera.position.set(cx + back * 0.35, cy + elev, cz + back)
    camera.lookAt(cx, cy, cz)
    camera.updateProjectionMatrix()
  }, [camera, center, radius])

  return null
}
