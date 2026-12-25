import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'

/*
 * StoreVerse 3D — procedural virtual supermarket.
 * No external 3D model files: every shelf, crate and product is generated
 * in code, so the scene costs nothing to host and loads instantly
 * (strict zero-budget requirement).
 */

const AISLE_VIEWS = {
  overview: { position: [0, 5.6, 14.5], target: [0, 1.3, -3] },
  'Fresh Produce': { position: [0, 2.9, 8.8], target: [0, 1.3, -3] },
  'Dairy & Eggs': { position: [-4.6, 2.6, 6], target: [-8.5, 1.6, -3] },
  Bakery: { position: [-4.6, 2.6, -2], target: [-8.5, 1.6, -9] },
  Beverages: { position: [4.6, 2.6, 6], target: [8.5, 1.6, -3] },
  Snacks: { position: [4.6, 2.6, -2], target: [8.5, 1.6, -9] },
  Household: { position: [1.5, 2.8, -7.2], target: [-8.6, 1.6, -12.8] },
}

function seededRandom(seed) {
  let value = seed
  return () => {
    value = (value * 16807) % 2147483647
    return (value - 1) / 2147483646
  }
}

function makeSignTexture(text, background = '#052e16') {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = background
  ctx.beginPath()
  ctx.roundRect(0, 0, 512, 128, 28)
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.font = '700 52px Inter, Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text.toUpperCase(), 256, 68)
  const texture = new THREE.CanvasTexture(canvas)
  texture.anisotropy = 4
  return texture
}

function Sign({ text, position, rotation = [0, 0, 0], width = 3.4, background }) {
  const texture = useMemo(() => makeSignTexture(text, background), [text, background])
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[width, width / 4]} />
      <meshBasicMaterial map={texture} transparent side={THREE.DoubleSide} />
    </mesh>
  )
}

/* One supermarket shelf unit filled with colorful product boxes (instanced). */
const AISLE_PHOTOS = {
  'Dairy & Eggs': [
    '/products/fresh-milk-1l.jpg',
    '/products/farm-eggs-12.jpg',
    '/products/greek-yogurt-500g.jpg',
    '/products/cheddar-cheese-200g.jpg',
  ],
  Bakery: [
    '/products/whole-wheat-bread.jpg',
    '/products/butter-croissants-4.jpg',
    '/products/chocolate-cake-1lb.jpg',
  ],
  Beverages: [
    '/products/orange-juice-1l.jpg',
    '/products/cold-coffee-300ml.jpg',
    '/products/mineral-water-6x15l.jpg',
    '/products/green-tea-25-bags.jpg',
  ],
  Snacks: [
    '/products/sea-salt-chips-150g.jpg',
    '/products/roasted-almonds-250g.jpg',
    '/products/chocolate-bar-100g.jpg',
    '/products/trail-mix-300g.jpg',
  ],
  Household: [
    '/products/laundry-detergent-2kg.jpg',
    '/products/dishwashing-liquid-750ml.jpg',
    '/products/paper-towels-6-rolls.jpg',
  ],
}
const FRUIT_PHOTOS = [
  '/products/fresh-red-apples.jpg',
  '/products/kinnow-oranges.jpg',
  '/products/fresh-tomatoes.jpg',
  '/products/green-grapes.jpg',
  '/products/bananas-dozen.jpg',
  '/products/fresh-carrots.jpg',
]

function ShelfUnit({ position, rotationY = 0, seed = 1, onClick, variant = 'boxes', category = 'Snacks' }) {
  const textures = useMemo(() => {
    const loader = new THREE.TextureLoader()
    return (AISLE_PHOTOS[category] || AISLE_PHOTOS.Snacks).map((src) => {
      const texture = loader.load(src)
      texture.colorSpace = THREE.SRGBColorSpace
      return texture
    })
  }, [category])
  const rows = 4
  const perRow = 14
  const count = rows * perRow

  const matrices = useMemo(() => {
    const random = seededRandom(seed * 997 + 13)
    const matrixList = []
    const dummy = new THREE.Object3D()
    for (let row = 0; row < rows; row += 1) {
      for (let i = 0; i < perRow; i += 1) {
        const x = -2.6 + i * 0.4 + (random() - 0.5) * 0.04
        const y = 0.55 + row * 0.72
        const height = 0.42 + random() * 0.2
        dummy.position.set(x, y + height / 2 - 0.21, (random() - 0.5) * 0.12)
        dummy.scale.set(0.3, height, 0.34)
        dummy.rotation.set(0, (random() - 0.5) * 0.08, 0)
        dummy.updateMatrix()
        matrixList.push(dummy.matrix.clone())
      }
    }
    return matrixList
  }, [seed])


  const setCapInstances = (mesh) => {
    if (!mesh) return
    const dummy = new THREE.Object3D()
    matrices.forEach((matrix, i) => {
      dummy.position.setFromMatrixPosition(matrix)
      dummy.scale.setFromMatrixScale(matrix)
      dummy.position.y += dummy.scale.y / 2 + 0.1
      dummy.scale.set(0.3, 1, 0.3)
      dummy.rotation.set(0, 0, 0)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  }

  return (
    <group position={position} rotation={[0, rotationY, 0]} onClick={onClick}>
      {/* frame */}
      <mesh position={[0, 1.7, -0.32]}>
        <boxGeometry args={[5.8, 3.4, 0.1]} />
        <meshStandardMaterial color="#334155" roughness={0.6} metalness={0.35} />
      </mesh>
      {[-2.85, 2.85].map((x) => (
        <mesh key={x} position={[x, 1.7, 0]}>
          <boxGeometry args={[0.12, 3.4, 0.8]} />
          <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.5} />
        </mesh>
      ))}
      {[0.34, 1.06, 1.78, 2.5, 3.22].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <boxGeometry args={[5.8, 0.07, 0.85]} />
          <meshStandardMaterial color="#64748b" roughness={0.45} metalness={0.55} />
        </mesh>
      ))}
      {/* price strip */}
      <mesh position={[0, 3.42, 0.1]}>
        <boxGeometry args={[5.8, 0.16, 0.06]} />
        <meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={0.25} />
      </mesh>
      {variant === 'bottles' ? (
        <>
          {textures.map((texture, group) => (
            <instancedMesh
              key={group}
              ref={(mesh) => {
                if (!mesh) return
                const dummy = new THREE.Object3D()
                let index = 0
                matrices.forEach((matrix, i) => {
                  if (i % textures.length !== group) return
                  dummy.position.setFromMatrixPosition(matrix)
                  dummy.scale.setFromMatrixScale(matrix)
                  dummy.rotation.set(0, 0, 0)
                  dummy.updateMatrix()
                  mesh.setMatrixAt(index, dummy.matrix)
                  index += 1
                })
                mesh.count = index
                mesh.instanceMatrix.needsUpdate = true
              }}
              args={[undefined, undefined, count]}
            >
              <cylinderGeometry args={[0.42, 0.46, 1, 14]} />
              <meshStandardMaterial map={texture} roughness={0.3} />
            </instancedMesh>
          ))}
          <instancedMesh ref={setCapInstances} args={[undefined, undefined, count]}>
            <cylinderGeometry args={[0.16, 0.2, 0.22, 10]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.45} />
          </instancedMesh>
        </>
      ) : (
        textures.map((texture, group) => (
          <instancedMesh
            key={group}
            ref={(mesh) => {
              if (!mesh) return
              const dummy = new THREE.Object3D()
              let index = 0
              matrices.forEach((matrix, i) => {
                if (i % textures.length !== group) return
                dummy.position.setFromMatrixPosition(matrix)
                dummy.scale.setFromMatrixScale(matrix)
                dummy.rotation.set(0, 0, 0)
                dummy.updateMatrix()
                mesh.setMatrixAt(index, dummy.matrix)
                index += 1
              })
              mesh.count = index
              mesh.instanceMatrix.needsUpdate = true
            }}
            args={[undefined, undefined, count]}
          >
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial map={texture} roughness={0.55} />
          </instancedMesh>
        ))
      )}
    </group>
  )
}

/* Wooden crate with a pyramid pile of fruit (instanced spheres). */
function FruitCrate({ position, seed = 1 }) {
  const texture = useMemo(() => {
    const loader = new THREE.TextureLoader()
    const tex = loader.load(FRUIT_PHOTOS[seed % FRUIT_PHOTOS.length])
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }, [seed])
  const setInstances = (mesh) => {
    if (!mesh) return
    const random = seededRandom(seed * 331 + 7)
    const dummy = new THREE.Object3D()
    let index = 0
    const layers = [
      { n: 5, y: 0.62 },
      { n: 4, y: 0.86 },
      { n: 3, y: 1.08 },
    ]
    for (const layer of layers) {
      for (let i = 0; i < layer.n; i += 1) {
        for (let j = 0; j < layer.n; j += 1) {
          dummy.position.set(
            (i - (layer.n - 1) / 2) * 0.24 + (random() - 0.5) * 0.03,
            layer.y,
            (j - (layer.n - 1) / 2) * 0.24 + (random() - 0.5) * 0.03,
          )
          dummy.scale.setScalar(0.115 + random() * 0.02)
          dummy.updateMatrix()
          mesh.setMatrixAt(index, dummy.matrix)
          index += 1
        }
      }
    }
    mesh.count = index
    mesh.instanceMatrix.needsUpdate = true
  }

  return (
    <group position={position}>
      {/* crate slats */}
      {[0.12, 0.3, 0.48].map((y) => (
        <group key={y}>
          <mesh position={[0, y, 0.62]}>
            <boxGeometry args={[1.35, 0.13, 0.05]} />
            <meshStandardMaterial color="#b08968" roughness={0.85} />
          </mesh>
          <mesh position={[0, y, -0.62]}>
            <boxGeometry args={[1.35, 0.13, 0.05]} />
            <meshStandardMaterial color="#a07c5c" roughness={0.85} />
          </mesh>
          <mesh position={[0.66, y, 0]}>
            <boxGeometry args={[0.05, 0.13, 1.3]} />
            <meshStandardMaterial color="#b08968" roughness={0.85} />
          </mesh>
          <mesh position={[-0.66, y, 0]}>
            <boxGeometry args={[0.05, 0.13, 1.3]} />
            <meshStandardMaterial color="#a07c5c" roughness={0.85} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[1.35, 0.08, 1.3]} />
        <meshStandardMaterial color="#8a6a4f" roughness={0.9} />
      </mesh>
      <instancedMesh ref={setInstances} args={[undefined, undefined, 50]}>
        <sphereGeometry args={[1, 18, 14]} />
        <meshStandardMaterial map={texture} roughness={0.35} />
      </instancedMesh>
    </group>
  )
}

/* Back wall of colorful produce, like the reference photo. */
function ProduceWall({ position }) {
  const textures = useMemo(() => {
    const loader = new THREE.TextureLoader()
    return FRUIT_PHOTOS.map((src) => {
      const tex = loader.load(src)
      tex.colorSpace = THREE.SRGBColorSpace
      return tex
    })
  }, [])

  return (
    <group position={position}>
      <mesh position={[0, 2, -0.45]}>
        <boxGeometry args={[13.6, 4.2, 0.25]} />
        <meshStandardMaterial color="#1f2937" roughness={0.7} />
      </mesh>
      {[0.48, 1.1, 1.72, 2.34, 2.96, 3.58].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <boxGeometry args={[13.4, 0.08, 0.7]} />
          <meshStandardMaterial color="#374151" roughness={0.5} metalness={0.4} />
        </mesh>
      ))}
      {textures.map((texture, group) => (
        <instancedMesh
          key={group}
          ref={(mesh) => {
            if (!mesh) return
            const random = seededRandom(4242)
            const dummy = new THREE.Object3D()
            let index = 0
            let counter = 0
            for (let row = 0; row < 5; row += 1) {
              for (let col = 0; col < 26; col += 1) {
                const x = -6.2 + col * 0.5
                const y = 0.8 + row * 0.62
                const z = (random() - 0.5) * 0.1
                const scale = 0.21 + random() * 0.04
                if (counter % textures.length === group) {
                  dummy.position.set(x, y, z)
                  dummy.scale.setScalar(scale)
                  dummy.rotation.set(0, 0, 0)
                  dummy.updateMatrix()
                  mesh.setMatrixAt(index, dummy.matrix)
                  index += 1
                }
                counter += 1
              }
            }
            mesh.count = index
            mesh.instanceMatrix.needsUpdate = true
          }}
          args={[undefined, undefined, 130]}
        >
          <sphereGeometry args={[1, 16, 12]} />
          <meshStandardMaterial map={texture} roughness={0.4} />
        </instancedMesh>
      ))}
    </group>
  )
}

function CameraRig({ aisle, controlsRef }) {
  const goal = useRef({ position: new THREE.Vector3(...AISLE_VIEWS.overview.position), target: new THREE.Vector3(...AISLE_VIEWS.overview.target) })

  useMemo(() => {
    const view = AISLE_VIEWS[aisle] || AISLE_VIEWS.overview
    goal.current = {
      position: new THREE.Vector3(...view.position),
      target: new THREE.Vector3(...view.target),
    }
  }, [aisle])

  useFrame((state, delta) => {
    const controls = controlsRef.current
    if (!controls) return
    const lambda = 2.2
    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, goal.current.position.x, lambda, delta)
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, goal.current.position.y, lambda, delta)
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, goal.current.position.z, lambda, delta)
    controls.target.x = THREE.MathUtils.damp(controls.target.x, goal.current.target.x, lambda, delta)
    controls.target.y = THREE.MathUtils.damp(controls.target.y, goal.current.target.y, lambda, delta)
    controls.target.z = THREE.MathUtils.damp(controls.target.z, goal.current.target.z, lambda, delta)
    controls.update()
  })
  return null
}

function Scene({ aisle, onSelectCategory }) {
  const controlsRef = useRef()
  const pick = (category) => (event) => {
    event.stopPropagation()
    onSelectCategory(category)
  }

  const crateColors = ['#dc2626', '#facc15', '#f97316', '#84cc16', '#ef4444', '#a855f7', '#22c55e', '#fb923c']

  return (
    <>
      <fog attach="fog" args={['#14301f', 30, 58]} />
      <ambientLight intensity={1.15} />
      <hemisphereLight args={['#ffffff', '#24402f', 1.0]} />
      <directionalLight position={[6, 12, 8]} intensity={1.5} />
      <pointLight position={[0, 5.5, 2]} intensity={85} color="#eafff2" />
      <pointLight position={[0, 5.5, -10]} intensity={70} color="#eafff2" />

      {/* polished floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]} receiveShadow>
        <planeGeometry args={[30, 40]} />
        <meshStandardMaterial color="#b7c9ba" roughness={0.22} metalness={0.12} />
      </mesh>
      {/* aisle guide lines */}
      {[-3.4, 3.4].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.01, -4]}>
          <planeGeometry args={[0.14, 34]} />
          <meshStandardMaterial color="#16a34a" emissive="#16a34a" emissiveIntensity={0.35} />
        </mesh>
      ))}

      {/* ceiling + linear lights, like the reference store */}
      <mesh position={[0, 6.4, -4]}>
        <boxGeometry args={[30, 0.2, 40]} />
        <meshStandardMaterial color="#24382c" roughness={0.9} />
      </mesh>
      {[-7, 0, 7].map((x) =>
        [-13, -6, 1, 8].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 6.24, z]}>
            <boxGeometry args={[0.28, 0.07, 5.4]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1.5} />
          </mesh>
        )),
      )}

      {/* central produce island */}
      <group onClick={pick('Fresh Produce')}>
        {crateColors.map((color, i) => (
          <FruitCrate
            key={color + i}
            seed={i + 3}
            position={[(i % 2 === 0 ? -0.85 : 0.85), 0, 3.4 - Math.floor(i / 2) * 1.85]}
          />
        ))}
      </group>
      <Sign text="Fresh Produce" position={[0, 3.6, 1.6]} width={3.0} />

      {/* left aisles */}
      <ShelfUnit position={[-8.6, 0, 0]} rotationY={Math.PI / 2} seed={11} category="Dairy & Eggs" onClick={pick('Dairy & Eggs')} />
      <ShelfUnit position={[-8.6, 0, -6.4]} rotationY={Math.PI / 2} seed={23} category="Bakery" onClick={pick('Bakery')} />
      <Sign text="Dairy & Eggs" position={[-7.6, 3.9, 0]} rotation={[0, Math.PI / 2, 0]} />
      <Sign text="Bakery" position={[-7.6, 3.9, -6.4]} rotation={[0, Math.PI / 2, 0]} background="#7c2d12" />

      {/* right aisles */}
      <ShelfUnit position={[8.6, 0, 0]} rotationY={-Math.PI / 2} seed={37} category="Beverages" onClick={pick('Beverages')} />
      <ShelfUnit position={[8.6, 0, -6.4]} rotationY={-Math.PI / 2} seed={41} category="Snacks" onClick={pick('Snacks')} />
      <Sign text="Beverages" position={[7.6, 3.9, 0]} rotation={[0, -Math.PI / 2, 0]} background="#075985" />
      <Sign text="Snacks" position={[7.6, 3.9, -6.4]} rotation={[0, -Math.PI / 2, 0]} background="#581c87" />

      {/* back produce wall + household shelf */}
      <ProduceWall position={[0, 0, -15.5]} />
      <Sign text="StoreVerse 3D" position={[0, 4.85, -15.1]} width={5.2} background="#052e16" />
      <ShelfUnit position={[-8.6, 0, -12.8]} rotationY={Math.PI / 2} seed={53} variant="bottles" category="Household" onClick={pick('Household')} />
      <ShelfUnit position={[8.6, 0, -12.8]} rotationY={-Math.PI / 2} seed={59} variant="bottles" category="Household" onClick={pick('Household')} />
      <Sign text="Household" position={[-7.6, 3.9, -12.8]} rotation={[0, Math.PI / 2, 0]} background="#1e3a8a" />

      {/* hanging sale banner + entrance cart, like a real store */}
      <group position={[0, 4.6, 6.5]}>
        <mesh position={[0, 0.75, 0]}>
          <boxGeometry args={[0.04, 1.1, 0.04]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
        <Sign text="Big Sale" position={[0, 0, 0]} width={2.6} background="#b91c1c" />
      </group>
      <group position={[2.6, 0, 6.8]} rotation={[0, -0.5, 0]}>
        <mesh position={[0, 0.62, 0]}>
          <boxGeometry args={[0.95, 0.55, 0.62]} />
          <meshStandardMaterial color="#94a3b8" wireframe />
        </mesh>
        <mesh position={[-0.58, 0.85, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.035, 0.035, 0.62, 10]} />
          <meshStandardMaterial color="#16a34a" roughness={0.4} />
        </mesh>
        {[
          [-0.38, 0.12, 0.24],
          [0.38, 0.12, 0.24],
          [-0.38, 0.12, -0.24],
          [0.38, 0.12, -0.24],
        ].map(([x, y, z]) => (
          <mesh key={`${x}${z}`} position={[x, y, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.11, 0.11, 0.05, 16]} />
            <meshStandardMaterial color="#1f2937" roughness={0.6} />
          </mesh>
        ))}
        <mesh position={[0.1, 0.95, 0.05]} rotation={[0.2, 0.4, 0.1]}>
          <boxGeometry args={[0.34, 0.42, 0.24]} />
          <meshStandardMaterial color="#f97316" roughness={0.55} />
        </mesh>
        <mesh position={[-0.22, 0.92, -0.08]} rotation={[-0.15, -0.3, 0]}>
          <boxGeometry args={[0.3, 0.38, 0.22]} />
          <meshStandardMaterial color="#0ea5e9" roughness={0.55} />
        </mesh>
      </group>

      {/* modern checkout counter with POS screens */}
      <group position={[-4.4, 0, 7.2]} rotation={[0, 0.35, 0]}>
        <mesh position={[0, 0.55, 0]}>
          <boxGeometry args={[3.4, 1.1, 1.15]} />
          <meshStandardMaterial color="#c7ced6" roughness={0.35} metalness={0.65} />
        </mesh>
        <mesh position={[0, 0.38, 0.59]}>
          <boxGeometry args={[3.2, 0.62, 0.04]} />
          <meshStandardMaterial color="#b08968" roughness={0.8} />
        </mesh>
        <mesh position={[-0.8, 1.13, 0]}>
          <boxGeometry args={[1.7, 0.07, 0.95]} />
          <meshStandardMaterial color="#1f2937" roughness={0.5} />
        </mesh>
        <mesh position={[0.95, 1.45, -0.1]} rotation={[-0.18, -0.25, 0]}>
          <boxGeometry args={[0.95, 0.65, 0.06]} />
          <meshStandardMaterial color="#0b1f16" emissive="#0ea5e9" emissiveIntensity={0.55} roughness={0.3} />
        </mesh>
        <mesh position={[0.95, 1.12, -0.1]}>
          <cylinderGeometry args={[0.05, 0.05, 0.35, 10]} />
          <meshStandardMaterial color="#374151" metalness={0.6} roughness={0.4} />
        </mesh>
        <mesh position={[1.55, 1.28, 0.25]} rotation={[-0.35, -0.4, 0]}>
          <boxGeometry args={[0.34, 0.42, 0.08]} />
          <meshStandardMaterial color="#111827" emissive="#22c55e" emissiveIntensity={0.35} roughness={0.4} />
        </mesh>
        <Sign text="Checkout" position={[0, 2.6, 0]} width={2.2} background="#075985" />
      </group>

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.08}
        minDistance={3}
        maxDistance={24}
        maxPolarAngle={Math.PI / 2.05}
        target={AISLE_VIEWS.overview.target}
      />
      <CameraRig aisle={aisle} controlsRef={controlsRef} />
    </>
  )
}

export default function StoreCanvas({ aisle, onSelectCategory, className = '' }) {
  return (
    <div className={className}>
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: AISLE_VIEWS.overview.position, fov: 52, near: 0.1, far: 80 }}
        gl={{ antialias: true }}
        style={{ background: 'linear-gradient(180deg,#0d2417 0%,#12301f 55%,#17402a 100%)' }}
      >
        <Scene aisle={aisle} onSelectCategory={onSelectCategory} />
      </Canvas>
    </div>
  )
}
