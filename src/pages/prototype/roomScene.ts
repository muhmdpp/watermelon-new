import * as THREE from 'three'

// Grey-block scene for testing the hero camera move. Units are metres.
// The outside wall is at z = 0: the street is +z, the room is -z.

const WIN = { w: 1.9, h: 1.35, y: 1.62 }
const SCREEN = { w: 0.62, h: 0.36, y: 1.1, z: -0.46 }
const ROOM = { x: 2.7, back: -4.8, top: 2.9 }

/* ---------- Camera path: edit these rows to change the move ----------
   p = scroll 0–1, yaw 0 = looking into the room, 180 = looking back at the window */
type Key = { p: number; x: number; y: number; z: number; yaw: number; pitch: number }
const PATH: Key[] = [
  { p: 0.0, x: -1.7, y: 1.75, z: 6.4, yaw: 0, pitch: 0 },
  { p: 0.2, x: -0.15, y: 1.75, z: 2.6, yaw: 0, pitch: -1 },
  { p: 0.32, x: 0, y: 1.8, z: 0.1, yaw: 0, pitch: -5 },
  { p: 0.41, x: 0.45, y: 1.75, z: -1.3, yaw: 45, pitch: -8 },
  { p: 0.5, x: 1.15, y: 1.6, z: -2.2, yaw: 115, pitch: -8 },
  { p: 0.61, x: 0.85, y: 1.4, z: -3.0, yaw: 158, pitch: -5 },
  { p: 0.73, x: 0, y: 1.2, z: -2.75, yaw: 180, pitch: -1.5 },
  { p: 0.82, x: 0, y: SCREEN.y, z: -2.2, yaw: 180, pitch: 0 },
  { p: 1.0, x: 0, y: SCREEN.y, z: SCREEN.z, yaw: 180, pitch: 0 }, // z is set by fit()
]

/** Smooth curve through the keys that never overshoots them (monotone cubic) */
function sample(keys: Key[], c: Exclude<keyof Key, 'p'>, p: number) {
  const n = keys.length
  let i = 0
  while (i < n - 2 && p > keys[i + 1].p) i++
  const slope = (k: number) => (keys[k + 1][c] - keys[k][c]) / (keys[k + 1].p - keys[k].p)
  const tangent = (k: number) => {
    if (k === 0) return 0
    if (k === n - 1) return slope(n - 2)
    const a = slope(k - 1)
    const b = slope(k)
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b)
  }
  const h = keys[i + 1].p - keys[i].p
  const t = Math.min(1, Math.max(0, (p - keys[i].p) / h))
  const t2 = t * t
  const t3 = t2 * t
  return (2 * t3 - 3 * t2 + 1) * keys[i][c] + (t3 - 2 * t2 + t) * h * tangent(i)
    + (3 * t2 - 2 * t3) * keys[i + 1][c] + (t3 - t2) * h * tangent(i + 1)
}

export function createRoom(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#1b1e1c')
  const camera = new THREE.PerspectiveCamera(45, 1, 0.02, 60)
  camera.rotation.order = 'YXZ'

  const edgeMat = new THREE.LineBasicMaterial({ color: '#000', transparent: true, opacity: 0.35 })
  const block = (w: number, h: number, d: number, x: number, y: number, z: number, color: string, parent: THREE.Object3D = scene, edges = true) => {
    const geo = new THREE.BoxGeometry(w, h, d)
    const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color }))
    mesh.position.set(x, y, z)
    if (edges) mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat))
    parent.add(mesh)
    return mesh
  }

  /* Outside wall, built around the window hole */
  const wall = '#565e5a'
  const left = -WIN.w / 2
  const right = WIN.w / 2
  const sill = WIN.y - WIN.h / 2
  const head = WIN.y + WIN.h / 2
  block(12, 14, 0.2, left - 6, 2, 0, wall, scene, false)
  block(12, 14, 0.2, right + 6, 2, 0, wall, scene, false)
  block(WIN.w, 9 - head, 0.2, 0, (9 + head) / 2, 0, wall, scene, false)
  block(WIN.w, sill + 5, 0.2, 0, (sill - 5) / 2, 0, wall, scene, false)
  // Window frame
  const wood = '#a9927a'
  block(WIN.w + 0.16, 0.08, 0.3, 0, head, 0, wood)
  block(WIN.w + 0.3, 0.08, 0.4, 0, sill, 0.04, wood)
  block(0.08, WIN.h, 0.3, left, WIN.y, 0, wood)
  block(0.08, WIN.h, 0.3, right, WIN.y, 0, wood)
  // The neighbours: dark windows
  for (const [x, y] of [[4.6, 1.62], [-4.6, 4.7], [4.6, 4.7], [-4.6, -1.5], [0, -1.5], [4.6, -1.5]]) {
    block(WIN.w, WIN.h, 0.04, x, y, 0.11, '#2a2f2c')
  }

  const above = block(WIN.w, WIN.h, 0.04, 0, 4.7, 0.11, '#2a2f2c')

  /* Curtains slide apart as the camera arrives */
  const curtains = [-1, 1].map((side) => {
    const c = block(WIN.w / 2, WIN.h + 0.2, 0.05, (side * WIN.w) / 4, WIN.y, -0.17, '#d6d0c2')
    c.material.emissive.set('#c08a3e') // lit from behind by the lamp
    return { side, mesh: c }
  })

  /* Room shell */
  const inside = '#59625d'
  const depth = -ROOM.back
  block(ROOM.x * 2, 0.1, depth, 0, -0.05, ROOM.back / 2, '#4a443d')
  block(ROOM.x * 2, 0.1, depth, 0, ROOM.top, ROOM.back / 2, inside)
  block(ROOM.x * 2, ROOM.top, 0.1, 0, ROOM.top / 2, ROOM.back, inside)
  block(0.1, ROOM.top, depth, -ROOM.x, ROOM.top / 2, ROOM.back / 2, inside)
  block(0.1, ROOM.top, depth, ROOM.x, ROOM.top / 2, ROOM.back / 2, inside)

  /* Desk under the window */
  const desk = '#9a7f66'
  block(2.3, 0.06, 0.75, 0, 0.74, -0.5, desk)
  block(0.5, 0.7, 0.65, -0.85, 0.36, -0.5, desk)
  block(0.06, 0.7, 0.65, 1.1, 0.36, -0.5, desk)

  /* iMac: the back faces the street, the screen faces the room */
  block(SCREEN.w + 0.04, SCREEN.h + 0.04, 0.03, 0, SCREEN.y, SCREEN.z + 0.018, '#c9cdcb')
  block(0.12, 0.16, 0.02, 0, 0.84, SCREEN.z + 0.05, '#c9cdcb')
  block(0.22, 0.012, 0.18, 0, 0.776, SCREEN.z + 0.03, '#c9cdcb')
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(SCREEN.w, SCREEN.h),
    new THREE.MeshBasicMaterial({ color: '#8AFF24' }),
  )
  screen.position.set(0, SCREEN.y, SCREEN.z)
  screen.rotation.y = Math.PI
  scene.add(screen)
  block(0.42, 0.015, 0.12, 0, 0.778, -0.72, '#dfe2e0')

  /* Books, lamp, chair pushed aside */
  for (let i = 0; i < 6; i++) block(0.26, 0.045, 0.19, 0.72 + (i % 2) * 0.02, 0.793 + i * 0.047, -0.42, i % 2 ? '#b9beb9' : '#8d958f')
  block(0.12, 0.02, 0.12, -0.7, 0.78, -0.4, '#c8b04a')
  block(0.02, 0.5, 0.02, -0.7, 1.03, -0.4, '#c8b04a')
  block(0.24, 0.08, 0.12, -0.62, 1.3, -0.42, '#f2d766')
  const chair = new THREE.Group()
  chair.position.set(-1.45, 0, -1.2)
  chair.rotation.y = -0.6
  scene.add(chair)
  block(0.45, 0.05, 0.45, 0, 0.46, 0, '#3f4441', chair)
  block(0.45, 0.45, 0.05, 0, 0.72, -0.22, '#3f4441', chair)
  block(0.06, 0.44, 0.06, 0, 0.22, 0, '#3f4441', chair)

  /* Shelf on the side the camera sweeps past */
  for (let i = 0; i < 5; i++) block(0.4, 0.04, 2, -ROOM.x + 0.25, 0.3 + i * 0.5, -2.4, desk)
  for (let i = 0; i < 22; i++) {
    const row = i % 4
    block(0.26, 0.26 + (i % 3) * 0.05, 0.07, -ROOM.x + 0.25, 0.47 + row * 0.5, -1.6 - Math.floor(i / 4) * 0.24 - row * 0.05, ['#b9beb9', '#8d958f', '#cfc8b6'][i % 3])
  }

  /* Bed on the other side, posters and a door at the back */
  block(1.1, 0.45, 2, ROOM.x - 0.6, 0.23, -1.4, '#38443f')
  block(0.7, 0.14, 0.4, ROOM.x - 0.6, 0.52, -0.65, '#cfd3d0')
  block(0.9, 2.1, 0.06, 1.3, 1.05, ROOM.back + 0.08, '#7d6b59')
  block(0.7, 0.95, 0.02, -0.9, 1.6, ROOM.back + 0.07, '#cfd3d0')
  block(0.5, 0.7, 0.02, -0.05, 1.65, ROOM.back + 0.07, '#a3aaa5')

  /* Light */
  scene.add(new THREE.HemisphereLight('#dfe8e4', '#5b5148', 1.3))
  const street = new THREE.DirectionalLight('#aebfca', 0.9)
  street.position.set(-3, 5, 8)
  scene.add(street)
  const lamp = new THREE.PointLight('#ffd9a0', 9, 9, 1.6)
  lamp.position.set(-0.5, 2, -1.3)
  scene.add(lamp)

  const keys = PATH.map((k) => ({ ...k }))

  function fit() {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    const portrait = camera.aspect < 0.8
    camera.fov = portrait ? 58 : 45
    camera.updateProjectionMatrix()
    // Stop where the screen just covers the whole view
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    const cover = Math.min(SCREEN.h, SCREEN.w / camera.aspect) / (2 * half)
    keys[keys.length - 1].z = SCREEN.z - cover * 0.9
    // Phones: window centred, sitting below the headline
    above.visible = !portrait
    keys[0].x = portrait ? 0 : PATH[0].x
    keys[0].y = portrait ? 2.5 : PATH[0].y
    keys[0].z = portrait ? 5.4 : PATH[0].z
    keys[1].x = portrait ? 0 : PATH[1].x
  }

  function render(p: number) {
    camera.position.set(sample(keys, 'x', p), sample(keys, 'y', p), sample(keys, 'z', p))
    camera.rotation.set(
      THREE.MathUtils.degToRad(sample(keys, 'pitch', p)),
      THREE.MathUtils.degToRad(sample(keys, 'yaw', p)),
      0,
    )
    const open = 0.25 + 0.75 * THREE.MathUtils.smoothstep(p, 0.08, 0.27)
    for (const { side, mesh } of curtains) {
      mesh.scale.x = 1 - open * 0.68
      mesh.position.x = side * (WIN.w / 2 - (WIN.w / 4) * mesh.scale.x)
    }
    renderer.render(scene, camera)
  }

  function dispose() {
    scene.traverse((o) => {
      if (o instanceof THREE.Mesh || o instanceof THREE.LineSegments) {
        o.geometry.dispose()
        ;(o.material as THREE.Material).dispose()
      }
    })
    renderer.dispose()
  }

  return { fit, render, dispose }
}
