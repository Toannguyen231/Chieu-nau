import { useEffect } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

/**
 * Offline-safe procedural studio lighting for Chiếu Nẫu 3D Craft Exhibitions.
 * Generates a soft indirect bounce environment map locally via Three.js RoomEnvironment
 * (zero external HDR network fetches, 100% PWA offline compatible) paired with two
 * curated artisan lighting moods:
 *  - 'morning': Nắng sớm Phú Yên (warm ivory-gold coastal morning daylight)
 *  - 'warm':    Đèn phòng ấm (intimate gallery lantern amber warmth)
 */
export default function StudioLighting({ mode = 'morning' }) {
  const { gl, scene } = useThree()

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    pmrem.compileEquirectangularShader()
    const roomEnv = new RoomEnvironment()
    const envRT = pmrem.fromScene(roomEnv, 0.04)

    scene.environment = envRT.texture

    return () => {
      scene.environment = null
      envRT.dispose()
      roomEnv.dispose?.()
      pmrem.dispose()
    }
  }, [gl, scene])

  useEffect(() => {
    if ('environmentIntensity' in scene) {
      scene.environmentIntensity = mode === 'morning' ? 0.52 : 0.36
    }
  }, [scene, mode])

  const isMorning = mode === 'morning'

  return (
    <>
      <hemisphereLight
        args={[
          isMorning ? '#fff9ee' : '#ffdca8',
          isMorning ? '#b89f78' : '#5e4326',
          isMorning ? 0.78 : 0.52
        ]}
      />
      <directionalLight
        position={isMorning ? [4.2, 6.2, 4.5] : [2.6, 4.8, 3.2]}
        intensity={isMorning ? 1.75 : 2.05}
        color={isMorning ? '#fff2d6' : '#ffc982'}
      />
      <directionalLight
        position={[-3.5, 2.8, -2.5]}
        intensity={isMorning ? 0.52 : 0.68}
        color={isMorning ? '#e8f0e4' : '#ffb469'}
      />
    </>
  )
}
