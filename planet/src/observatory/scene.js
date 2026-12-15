import * as T from 'three'
import { group, random, tau, glow, bake, face } from './atelier.js'
import { heavens } from './sky.js'
import { meadow } from './garden.js'
import { balloon, library, observatory, rose, telescope } from './models.js'

function moon(scene) {
  const shape = new T.Shape()
  shape.moveTo(0.39, 0.94)
  shape.bezierCurveTo(-1.48, 0.58, -0.69, -1.69, 0.88, -0.52)
  shape.bezierCurveTo(-0.14, -0.94, -0.53, 0.38, 0.39, 0.94)
  const geometry = new T.ExtrudeGeometry(shape, {
    depth: 0.08,
    bevelSize: 0.017,
    bevelThickness: 0.013,
    bevelSegments: 4,
    curveSegments: 48,
  })
  const crescent = new T.Mesh(geometry, new T.MeshBasicMaterial({ color: '#ffda8d' }))
  crescent.scale.setScalar(0.68)
  crescent.rotation.z = -0.19
  scene.add(crescent)
  glow(crescent, -0.21, 0, 0, 4.5, 0.32, '#ffd79b')
  glow(crescent, -0.23, -0.24, 0, 2, 0.29, '#ffbb5d')
  return crescent
}

function letter(scene) {
  const mail = group(scene)
  const sheet = group(mail)
  for (const side of [-1, 1]) {
    face(sheet, '#f7d498', [
      [0, 0, 0.53],
      [side * 0.84, 0.1, -0.43],
      [side * 0.12, 0.14, -0.32],
    ])
    face(sheet, '#c68e5c', [
      [0, 0, 0.53],
      [side * 0.12, 0.14, -0.32],
      [0, -0.13, -0.41],
    ])
  }
  bake(sheet)
  return mail
}

function lights(scene) {
  const fill = new T.HemisphereLight('#ffecd5', '#885436', 1.1)
  scene.add(fill)
  const sun = new T.DirectionalLight('#ffdcac', 2.26)
  sun.position.set(-5, 8, 5)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(innerWidth < 700 ? 1024 : 2048)
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.1, far: 25 })
  sun.shadow.normalBias = 0.011
  sun.shadow.bias = -0.00022
  scene.add(sun)
  const rim = new T.DirectionalLight('#ff9b55', 3.3)
  rim.position.set(4, 3, -5)
  scene.add(rim)
  const blue = new T.DirectionalLight('#92bcff', 1.25)
  blue.position.set(4, 2, 2)
  scene.add(blue)
  return (value) => {
    sun.intensity = 1.95 - value * 1.63
    fill.intensity = 1.07 - value * 0.62
    rim.intensity = 2.95 - value * 1.92
    blue.intensity = 1.12 - value * 0.36
    scene.backgroundIntensity = 1 - value * 0.62
  }
}

// Azimuth, elevation, distance, target height, horizontal framing.
const views = [
  [0.12, 0.135, 12.55, 1.57, 0.171],
  [-0.55, 0.12, 9.35, 1.89, 0.187],
  [0.72, 0.22, 8.35, 1.13, 0.167],
  [-1.16, 0.29, 7.47, 1.08, 0.142],
  [-0.68, 0.01, 8.55, 2.19, 0.204],
]

export function createScene(canvas, visit, motion) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.07
  const camera = new T.PerspectiveCamera(36, 1, 0.1, 80)
  const scene = new T.Scene()
  random(1937)
  const paintSky = heavens(scene)
  const illuminate = lights(scene)
  const time = meadow(scene)
  const house = observatory(scene)
  const books = library(scene)
  const bloom = rose(scene)
  const scope = telescope(scene, 1.95, 0.12, 1.23, 1.14)
  scope.rotation.y = -0.39
  bake(scope)
  const air = balloon(scene)
  const crescent = moon(scene)
  const plane = letter(scene)
  // The moving balloon and paper plane never leave stale shadows on the hill.
  for (const moving of [air, plane])
    moving.traverse((o) => {
      o.castShadow = false
    })
  const fly = []
  for (let i = 0; i < 44; i++) {
    const spark = glow(
      scene,
      (random() - 0.5) * 9,
      0.16 + random() * 2.6,
      random() * 4,
      0.047 + random() * 0.105,
      0.8,
      '#ffda75',
    )
    fly.push({ spark, base: spark.position.clone() })
  }
  const tooltip = document.querySelector('.object-name')
  let night = 0,
    nightTarget = 0
  const targets = [house, scope, books, air, bloom]
  const picks = []
  targets.forEach((target, index) =>
    target.traverse((obj) => {
      if (obj.isMesh) {
        obj.userData.chapter = index + 1
        picks.push(obj)
      }
    }),
  )
  let compact,
    width,
    height,
    chapter = 0,
    last = 0,
    elapsed = 0,
    frame
  let dragAngle = 0,
    tilt = 0,
    zoom = 1,
    mouseX = 0,
    mouseY = 0
  // Two damped stages give chapter changes a soft departure as well as a soft landing.
  const approach = [...views[0]]
  const rig = [...views[0]]
  let aimX = 0,
    aimZ = 0,
    framing = 0
  const centers = [
    [0, 0],
    [0.27, -0.32],
    [1.86, 1.19],
    [-1.91, 1.05],
    [-3.49, -0.72],
  ]
  function magnification() {
    if (compact) return Math.max(1.21, 0.79 / camera.aspect)
    return Math.max(1, 1.48 / camera.aspect)
  }
  const look = new T.Vector3()
  const pointer = new T.Vector2(),
    ray = new T.Raycaster()
  let dragging
  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    compact =
      matchMedia('(max-width:799px), (max-aspect-ratio:1.08/1)').matches && !(height <= 600 && width > height)
    camera.aspect = width / height
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, compact ? 1.55 : 1.65, Math.sqrt(3300000 / (width * height))),
    )
    renderer.setSize(width, height, false)
    renderer.shadowMap.needsUpdate = true
  }
  function pick(event) {
    pointer.set((event.clientX / width) * 2 - 1, 1 - (event.clientY / height) * 2)
    ray.setFromCamera(pointer, camera)
    return ray.intersectObjects(picks, false)[0]?.object.userData.chapter
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || dragging) return
    tooltip.hidden = true
    dragging = { id: e.pointerId, x: e.clientX, y: e.clientY, angle: dragAngle }
    canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove', (e) => {
    if (dragging && e.pointerId === dragging.id) {
      dragAngle = dragging.angle - (e.clientX - dragging.x) * 0.005
      canvas.style.cursor = 'grabbing'
    } else if (!dragging) {
      mouseX = e.clientX / width - 0.5
      mouseY = e.clientY / height - 0.5
      const hit = pick(e)
      canvas.style.cursor = hit ? 'pointer' : 'grab'
      tooltip.hidden = !hit || compact || e.pointerType !== 'mouse'
      if (!tooltip.hidden) {
        tooltip.textContent =
          hit === 5
            ? document.querySelector('.night').title
            : document.querySelectorAll('nav a')[hit - 1].textContent
        tooltip.style.transform =
          'translate(' + Math.min(e.clientX + 18, width - 128) + 'px,' + Math.max(8, e.clientY - 43) + 'px)'
      }
    }
  })
  canvas.addEventListener('pointerleave', () => {
    tooltip.hidden = true
    mouseX = mouseY = 0
  })
  canvas.addEventListener('pointerup', (e) => {
    if (!dragging || dragging.id !== e.pointerId) return
    const dx = e.clientX - dragging.x,
      dy = e.clientY - dragging.y
    dragging = null
    canvas.style.cursor = 'grab'
    if (Math.hypot(dx, dy) < 7) {
      const hit = pick(e)
      if (hit === 5) document.querySelector('.night').click()
      else if (hit) visit(hit)
    } else if (Math.abs(dy) > 54 && Math.abs(dx) < Math.abs(dy) * 0.65) visit(chapter - Math.sign(dy))
  })
  canvas.addEventListener('lostpointercapture', () => {
    dragging = null
    canvas.style.cursor = 'grab'
  })
  function render(now) {
    const dt = Math.min((now - last) / 1000, 0.07)
    last = now
    const animate = motion()
    if (animate) elapsed += dt
    const t = elapsed
    const blend = animate ? 1 - Math.exp(-dt * 5.2) : 1
    const goal = views[chapter]
    const targetAngle = goal[0] + dragAngle + (animate && !dragging ? mouseX * 0.085 : 0)
    approach[0] +=
      Math.atan2(Math.sin(targetAngle - approach[0]), Math.cos(targetAngle - approach[0])) *
      (dragging ? 1 : blend)
    for (let i = 1; i < 5; i++) approach[i] += (goal[i] - approach[i]) * blend
    for (let i = 0; i < 5; i++) rig[i] += (approach[i] - rig[i]) * (dragging ? 1 : blend)
    tilt += ((animate ? mouseY * 0.047 : 0) - tilt) * blend
    zoom += (magnification() - zoom) * blend
    night += (nightTarget - night) * (animate ? 1 - Math.exp(-dt * 2.3) : 1)
    illuminate(night)
    const [x, z] = centers[chapter]
    aimX += ((compact && chapter === 4 ? -2.64 : x) - aimX) * blend
    aimZ += (z - aimZ) * blend
    framing += ((chapter ? -0.338 : 0.14) - framing) * blend
    const [angle, elev, distance, level, shift] = rig
    const d = distance * zoom
    const aim = level
    camera.position.set(aimX + Math.sin(angle) * d, aim + (elev + tilt) * d, aimZ + Math.cos(angle) * d)
    look.set(aimX, aim, aimZ)
    camera.lookAt(look)
    camera.setViewOffset(
      width,
      height,
      compact ? 0 : -width * shift,
      compact ? -height * framing : 0,
      width,
      height,
    )
    camera.updateMatrixWorld()
    paintSky(angle, camera.aspect, compact)
    const moonAngle = angle * 0.64 + 0.265 + Math.min(0, aimX) * 0.069
    crescent.position.set(Math.sin(moonAngle) * 6, 4.36, -Math.cos(moonAngle) * 6)
    crescent.rotation.y = angle
    air.position.x = compact ? -2.66 : -3.49
    air.scale.setScalar(compact ? 0.83 : 1)
    air.position.y = 2.84 + Math.sin(t * 0.69) * 0.122
    air.rotation.z = Math.sin(t * 0.51) * 0.047
    air.rotation.y = t * 0.071
    plane.position.set(
      3.6 * Math.cos(t * 0.223 + 0.14),
      2.03 + 0.49 * Math.sin(t * 0.52),
      3.6 * Math.sin(t * 0.223 + 0.14),
    )
    plane.rotation.set(-0.12 * Math.cos(t * 0.52), -t * 0.223 - 0.14, 0.21 * Math.sin(t * 0.46))
    plane.scale.setScalar(0.34)
    fly.forEach(({ spark, base }, i) => {
      spark.position.x = base.x + Math.cos(i + t * 0.53) * 0.16
      spark.position.y = base.y + Math.sin(i + t * 0.82) * 0.188
      spark.material.opacity = 0.48 + 0.45 * Math.sin(i * 4.1 + t * 1.8)
    })
    time.value = t
    renderer.render(scene, camera)
    if (animate) frame = requestAnimationFrame(render)
  }
  function refresh() {
    cancelAnimationFrame(frame)
    if (!document.hidden) frame = requestAnimationFrame(render)
  }
  window.addEventListener('resize', () => {
    resize()
    refresh()
  })
  document.addEventListener('visibilitychange', refresh)
  canvas.addEventListener('pointermove', () => {
    if (!motion() && dragging) refresh()
  })
  resize()
  zoom = magnification()
  framing = 0.14
  refresh()
  return {
    refresh,
    setNight(value) {
      nightTarget = Number(value)
      refresh()
    },
    focus(index) {
      tooltip.hidden = true
      chapter = index
      dragAngle = mouseX = mouseY = 0
      refresh()
    },
  }
}
