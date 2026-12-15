import { createPlane, createFox, createPrince } from './visitors.js'
import { cockpit } from './models.js'
import * as T from 'three'
import { random, group, glow, chip, ball, bake, tau } from './atelier.js'
import { asteroid, hill, tufts, wheat, appleTree, dunes } from './garden.js'
import { chair, volcano, rose, lantern, well, flock } from './models.js'
import { heavens } from './sky.js'

const perspectives = [
  // Distance, camera height, gaze height, heading
  [11.18, 1.85, -1.25, 0.12],
  [11.2, 1.55, -0.68, 0.26],
  [4.5, 1.36, 1.08, 0],
  [8.75, 2.97, 1.03, 0.31],
]
const ease = (x) => x * x * (3 - 2 * x)
const clamp = T.MathUtils.clamp

function footprints(parent) {
  const tracks = []
  for (let i = 0; i < 15; i++) {
    const z = -0.47 + i * 0.218,
      x = 0.18 * Math.sin(z * 1.4) + (i % 2 ? 0.116 : -0.106)
    const paw = group(parent, x, 0.006, z)

    ball(paw, '#865324', 0, 0, 0, 0.061, 0.012, 0.056)
    for (let j = -1; j < 2; j++)
      ball(paw, '#865324', j * 0.047, 0, 0.068 - 0.013 * Math.abs(j), 0.018, 0.01, 0.023)
    bake(paw)
    tracks.push(paw)
  }
  return (progress) =>
    tracks.forEach((paw, i) => {
      paw.visible = i < progress * tracks.length
    })
}

function buildWorlds(scene) {
  const worlds = perspectives.map((_, i) => group(scene, 22 * i, 0, 0))
  const [home, small, field, desert] = worlds
  const stone = asteroid(home, 2.4, '#efbb6f', '#765345')
  tufts(home, 2.4, 462)
  const seat = chair(home)
  const flower = rose(home)
  flower.garden.scale.setScalar(0.82)
  flower.garden.position.set(0.24, -0.105, 0.38)
  const prince = createPrince()
  prince.group.scale.setScalar(4.5)
  prince.group.position.set(-0.54, hill(-0.54, 0.37), 0.37)
  prince.group.rotation.set(0, 0.51, 0.19)
  home.add(prince.group)
  const plane = createPlane()
  cockpit(plane)
  plane.scale.setScalar(5.6)
  home.add(plane)
  const fox = createFox()
  fox.scale.setScalar(4.25)
  field.add(fox)
  function animateVisitors(t, near) {
    const cloth = prince.tail.geometry.attributes.position
    for (let i = 0; i < cloth.count; i++) {
      const x = cloth.getX(i)
      cloth.setZ(i, x * 0.22 * Math.sin(42 * x + t * 2))
      cloth.setY(i, (i < 19 ? 0.015 : -0.015) - x * (0.18 + 0.19 * Math.cos(34 * x + t * 2.3)))
    }
    cloth.needsUpdate = true
    const a = t * 0.29 - 1.82
    plane.position.set(3.25 * Math.sin(a), 1.04 + 0.36 * Math.cos(2 * a), -2.7 * Math.cos(a))
    plane.rotation.set(0.12 * Math.sin(a * 2), Math.PI / 2 - a, -0.22, 'YXZ')
    plane.userData.prop.rotation.z = t * 31
    const z = -0.74 + near * 2.51
    fox.position.set(0.16 * Math.sin(z * 1.4), -0.012 + 0.024 * Math.sin(near * 56) ** 2 * (1 - near), z)
    fox.rotation.y = -0.78 * near
    fox.userData.head.rotation.y = 0.71 * near + 0.07 * Math.sin(t * 1.3)
    fox.userData.head.rotation.z = 0.12 * Math.sin(t * 1.4)
    fox.userData.tail.rotation.y = -0.44 + 0.29 * Math.sin(t * 2)
  }
  const smoke = [volcano(home, -1.57, -0.6, 1.19, true), volcano(home, 1.7, -0.46, 0.84, true)]
  volcano(home, -1.69, 0.87, 0.76, false)
  const lampGround = asteroid(small, 1.99, '#b49778', '#535470')
  const lamp = lantern(small)
  lamp.lamp.scale.setScalar(0.525)
  tufts(small, 1.99, 240)
  const meadow = new T.Mesh(new T.CircleGeometry(10, 96), new T.MeshStandardMaterial({ color: '#d69f56' }))
  meadow.rotation.x = -Math.PI / 2
  meadow.receiveShadow = true
  field.add(meadow)
  const wind = wheat(field)
  const tracks = footprints(field)
  appleTree(field)
  const sand = asteroid(desert, 6.6, '#efbf80', '#b16845')
  const water = well(desert)
  const ridges = dunes(desert)
  const pebbles = group(desert)
  for (let i = 0; i < 200; i++) {
    const a = random() * tau,
      r = 1.36 + random() * 4
    const x = r * Math.sin(a),
      z = r * Math.cos(a)
    chip(
      pebbles,
      i % 2 ? '#be895d' : '#a77048',
      x,
      hill(x, z, 6.6),
      z,
      0.04 + random() * 0.15,
      random() * 0.091,
      0.066,
    )
  }
  bake(pebbles)
  const hits = [
    [stone, seat, flower.garden],
    [lampGround, lamp.lamp],
    [meadow],
    [sand, water.frame, water.pail, water.wheel],
  ]
  for (const [i, targets] of hits.entries()) {
    for (const target of targets.slice(1))
      target.traverse((o) => {
        if (o.isMesh) o.userData.action = i === 0 && target === flower.garden ? 'rose' : 'primary'
      })
  }
  meadow.userData.action = 'primary'
  return {
    worlds,
    hits,
    animateVisitors,
    seat,
    flower,
    smoke,
    lamp,
    wind,
    tracks,
    water,
    ridges,
    birds: flock(home),
  }
}

function makeLights(scene) {
  const ambient = new T.HemisphereLight('#fff0d3', '#9686a0', 1.34)
  const key = new T.DirectionalLight('#ffdfaa', 2.23)
  key.castShadow = true
  key.shadow.mapSize.setScalar(innerWidth < 740 ? 1024 : 2048)
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.1, far: 24 })
  key.shadow.normalBias = 0.013
  key.shadow.bias = -0.0003
  const bounce = new T.DirectionalLight('#a3c5fc', 0.63)
  const edge = new T.DirectionalLight('#ffb55c', 3.2)
  scene.add(ambient, key, key.target, bounce, bounce.target, edge, edge.target)
  return (x, day) => {
    key.target.position.x = bounce.target.position.x = edge.target.position.x = x
    key.position.set(x - 4, 7, 3)
    bounce.position.set(x + 1, 1, 6)
    edge.position.set(x + 4, 3, -6)
    key.intensity = 0.27 + day * 1.97
    ambient.intensity = 0.59 + day * 0.95
    edge.intensity = 0.52 + day * 3.46
  }
}

export function createScene(canvas, act, go, motion) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.04
  const camera = new T.PerspectiveCamera(39, 1, 0.1, 78)
  const scene = new T.Scene()
  random(612)
  const paint = heavens(scene)
  const light = makeLights(scene)
  const { worlds, hits, animateVisitors, seat, flower, smoke, lamp, wind, tracks, water, ridges, birds } =
    buildWorlds(scene)
  const floating = []
  for (let i = 0; i < 170; i++) {
    const sprite = glow(scene, 0, 0, 0, 0.042 + random() * 0.123, 0.6, '#ffdd8b')
    floating.push({ sprite, x: (random() - 0.5) * 80 + 32, y: random() * 8 - 3, z: (random() - 0.5) * 9 })
  }
  const ray = new T.Raycaster(),
    pointer = new T.Vector2()
  const hint = document.querySelector('.object-name')
  let width,
    height,
    portrait,
    frame,
    last = 0,
    t = 0,
    stage = 0
  let drag,
    rotation = 0,
    lean = 0,
    mouseX = 0,
    mouseY = 0
  let departure = 0,
    flight = 1,
    position = 0,
    angle = 0,
    offset = 0,
    zoom = 0,
    cover = 0,
    sunset = 0,
    chairAngle = 0,
    lit = 0,
    near = 0,
    raised = 0
  let state
  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    portrait = width / height < 1.08
    camera.aspect = width / height
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, portrait ? 1.6 : 1.75, Math.sqrt(3200000 / (width * height))),
    )
    renderer.setSize(width, height, false)
    renderer.shadowMap.needsUpdate = true
  }
  function actionAt(e) {
    if (flight < 0.9) return
    pointer.set((2 * e.clientX) / width - 1, 1 - (2 * e.clientY) / height)
    ray.setFromCamera(pointer, camera)
    return ray.intersectObjects(hits[stage], true)[0]?.object.userData.action
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || drag) return
    hint.hidden = true
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, rotation, lean }
    canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove', (e) => {
    if (drag) {
      if (drag.id !== e.pointerId) return
      rotation = drag.rotation - (e.clientX - drag.x) * 0.0065
      lean = clamp(drag.lean + (e.clientY - drag.y) * 0.006, -0.55, 2)
      canvas.style.cursor = 'grabbing'
      if (!motion()) refresh()
    } else {
      mouseX = e.clientX / width - 0.5
      mouseY = e.clientY / height - 0.5
      const hit = actionAt(e)
      canvas.style.cursor = hit ? 'pointer' : 'grab'
      hint.hidden = !hit || portrait || e.pointerType !== 'mouse'
      if (!hint.hidden) {
        hint.textContent = document.querySelector(hit === 'rose' ? '.rose' : '.begin').textContent
        hint.style.transform =
          'translate(' + Math.min(width - 148, e.clientX + 14) + 'px,' + Math.max(10, e.clientY - 44) + 'px)'
      }
    }
  })
  canvas.addEventListener('pointerup', (e) => {
    if (!drag || drag.id !== e.pointerId) return
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    drag = null
    if (Math.hypot(dx, dy) < 7) {
      const hit = actionAt(e)
      if (hit) act(hit)
    } else if (e.pointerType === 'touch' && Math.abs(dy) > 62 && Math.abs(dy) > Math.abs(dx) * 1.5)
      go(stage - Math.sign(dy))
  })
  canvas.addEventListener('lostpointercapture', () => {
    drag = null
    canvas.style.cursor = 'grab'
  })
  canvas.addEventListener('pointerleave', () => {
    hint.hidden = true
    mouseX = mouseY = 0
  })
  const up = new T.Vector3(0, 1, 0),
    normal = new T.Vector3()
  const view = [...perspectives[0]]
  let day = 1,
    warmth = 1,
    sunY = 0.74,
    turn = 0
  function draw(now) {
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    const playing = motion()
    if (playing) t += dt
    const damp = (v, target, k = 4) => (playing ? T.MathUtils.lerp(v, target, 1 - Math.exp(-k * dt)) : target)
    if (stage === 1 && playing) turn += (dt * tau) / 60
    const arrived = flight === 1
    flight = playing ? Math.min(1, flight + dt / 1.55) : 1
    position = T.MathUtils.lerp(departure, stage, ease(flight))
    const transit = Math.sin(Math.PI * flight) ** 2
    const x = position * 22
    for (let i = 0; i < 4; i++) {
      worlds[i].visible = Math.abs(position - i) < 0.86 && (i === stage || Math.abs(departure - i) < 0.86)
      view[i] = damp(view[i], perspectives[stage][i])
    }
    // A flight pulls away from the ground before descending into the next landscape.
    const yaw = rotation + (playing && !drag ? mouseX * 0.125 : 0)
    angle += Math.atan2(Math.sin(yaw - angle), Math.cos(yaw - angle)) * (drag ? 1 : damp(0, 1, 6))
    offset = damp(offset, lean + (playing ? mouseY * 0.32 : 0))
    cover = damp(cover, state.open ? 1 : 0, 3)
    lit = damp(lit, state.lit ? 1 : 0, 3.3)
    raised = damp(raised, state.raised ? 1 : 0, 2)
    near = damp(near, state.waiting ? 1 : 0, 0.57)
    if (state.seen !== sunset) {
      sunset = Math.min(state.seen, sunset + (playing ? dt * 0.135 : 1))
    }
    const phase = state.seen ? clamp(1 - (state.seen - sunset), 0, 1) : 0
    const sunsetProgress = state.seen ? ease(phase) : 0
    chairAngle = damp(chairAngle, state.seen * 0.59, 2.3)
    const chairX = 1.097 * Math.cos(chairAngle),
      chairZ = 1.097 * Math.sin(chairAngle) + 0.1
    seat.position.set(chairX, hill(chairX, chairZ) - 0.017, chairZ)
    seat.quaternion.setFromUnitVectors(up, normal.set(chairX, seat.position.y + 2.4, chairZ).normalize())
    seat.rotateY(-0.93 - chairAngle)
    flower.lid.position.set(-cover * 0.75, Math.sin(Math.PI * cover) * 0.98 - cover * 0.28, -cover * 0.24)
    flower.lid.rotation.z = cover * 0.22
    birds(t)
    animateVisitors(t, near)
    smoke.forEach((update) => update(t))
    lamp.set(lit * (0.98 + 0.02 * Math.sin(t * 7)))
    tracks(near)
    wind.value = t
    water.set(raised, t)
    const first = stage === 0
    const seated = first && state.seen > 0 && !state.open && !state.wide
    const aim = first
      ? state.wide
        ? 0
        : state.open
          ? 0.48
          : seated
            ? 0.75
            : 0
      : stage === 2
        ? near * 0.28
        : stage === 3
          ? raised * 0.24
          : 0
    zoom = damp(zoom, aim, 2.65)
    const ratio = portrait ? Math.max(1.56, 0.78 / camera.aspect) : Math.max(1, 1.39 / camera.aspect)
    const inField = Math.max(0, 1 - Math.abs(position - 2))
    const distance = (view[0] * (1 - zoom * 0.49) + transit * 7.8) * T.MathUtils.lerp(ratio, 1, inField)
    const localAngle = Math.atan2(Math.sin(chairAngle), Math.cos(chairAngle))
    const heading = angle + view[3] - localAngle * (1 - ease(clamp(position, 0, 1)))
    ridges.rotation.y = heading
    const elevation = view[1] + offset * (1 - inField * 0.8) + transit * 4.3 - inField * near * 0.37
    camera.position.set(x + Math.sin(heading) * distance, elevation, Math.cos(heading) * distance)
    camera.lookAt(x, view[2] + (first ? zoom * 2.13 : 0) + transit - inField * near * 0.51, 0)
    const shift = portrait ? 0 : width * (0.145 - 0.06 * transit)
    camera.fov = 39 + inField * 29
    camera.setViewOffset(
      width,
      height,
      -shift,
      portrait ? -height * (0.026 + 0.033 * Math.max(0, 1 - Math.abs(position - 1))) : 0,
      width,
      height,
    )
    camera.updateMatrixWorld()
    const highSun = portrait ? 0.63 : 0.745
    const lightBlend = playing ? 1 - Math.exp(-dt * 4.7) : 1
    let targetDay = 1,
      targetWarmth = 1,
      targetSun = highSun
    if (first) {
      targetDay = 1 - 0.93 * sunsetProgress * (state.wide || state.open ? 0 : 1)
      targetSun = highSun - 0.53 * sunsetProgress * (state.wide || state.open ? 0 : 1)
    } else if (stage === 1) {
      targetDay = 0.07 + 0.75 * Math.max(0, -Math.cos(turn))
      targetWarmth = 0.26
      targetSun = 0.42 - 0.29 * Math.cos(turn)
    } else if (stage === 2) {
      targetDay = 0.93
      targetWarmth = 0.83
    } else {
      targetDay = 0.29 + raised * 0.69
      targetSun = 0.395 + raised * (highSun - 0.415)
    }
    day = T.MathUtils.lerp(day, targetDay, lightBlend)
    warmth = T.MathUtils.lerp(warmth, targetWarmth, lightBlend)
    sunY = T.MathUtils.lerp(sunY, targetSun, lightBlend)
    light(x, day)
    paint(
      camera.aspect,
      heading + position * 0.98 + (stage === 1 ? turn : 0),
      t,
      day,
      portrait ? (first ? 0.17 : 0.79) : 0.835 + (first ? zoom * 0.12 : 0),
      sunY,
      warmth,
      transit,
      seated ? zoom / 0.75 : 0,
    )
    for (const [i, { sprite, x: px, y, z }] of floating.entries()) {
      sprite.visible = Math.abs(px - x) < 11
      if (!sprite.visible) continue
      sprite.position.set(px + 0.19 * Math.cos(t * 0.28 + i), y + 0.19 * Math.sin(t * 0.62 + i), z)
      sprite.material.opacity = 0.57 + 0.36 * Math.sin(t * 1.73 + i)
    }
    if (
      !arrived ||
      Math.abs(raised - Number(state.raised)) > 0.001 ||
      Math.abs(cover - Number(state.open)) > 0.001 ||
      Math.abs(chairAngle - state.seen * 0.59) > 0.001
    )
      renderer.shadowMap.needsUpdate = true
    renderer.render(scene, camera)
    if (playing) frame = requestAnimationFrame(draw)
  }
  function refresh() {
    cancelAnimationFrame(frame)
    if (!document.hidden) frame = requestAnimationFrame(draw)
  }
  resize()
  window.addEventListener('resize', () => {
    resize()
    refresh()
  })
  document.addEventListener('visibilitychange', refresh)
  return {
    refresh,
    focus(index, values, reset) {
      hint.hidden = true
      if (!state) {
        position = index
        Object.assign(view, perspectives[index])
      }
      if (index !== stage && state) {
        departure = position
        flight = 0
        turn = 0
      } else if (!state) departure = index
      if (reset || stage !== index) rotation = lean = mouseX = mouseY = 0
      stage = index
      // A quick second click restarts the descent instead of queueing long sunsets.
      if (values.seen - sunset > 1) sunset = values.seen - 1
      state = values
      renderer.shadowMap.needsUpdate = true
      refresh()
    },
  }
}
