import * as T from 'three'
import {
  group,
  drum,
  box,
  ball,
  hoop,
  rod,
  chip,
  bake,
  glow,
  tau,
  brass,
  iron,
  oak,
  random,
} from './atelier.js'
import { hill } from './garden.js'

// The bell jar uses a view-dependent reflection so its silhouette stays clear
// without an environment map or a second render of the scene.
export function rose(parent) {
  const garden = group(parent, -0.12, -0.09, 0.24)
  const plant = group(garden)
  drum(plant, oak, 0, 0.05, 0, 0.35, 0.22, 0.32)
  drum(plant, brass, 0, 0.19, 0, 0.347, 0.077, 0.347)
  drum(plant, iron, 0, 0.235, 0, 0.289, 0.023)
  rod(plant, '#36552d', [0, 0.24, 0], [-0.047, 0.58, 0], 0.023)
  rod(plant, '#36552d', [-0.047, 0.58, 0], [0.028, 0.866, 0], 0.018)
  for (const [x, y] of [
    [-0.131, 0.52],
    [0.08, 0.639],
  ]) {
    const leaf = ball(plant, '#437742', x, y, 0, 0.14, 0.036, 0.07)
    leaf.rotation.z = Math.sign(x) * 0.5
  }
  for (let i = 0; i < 16; i++) {
    const petal = group(plant, 0.026, 0.867 + i * 0.005, 0)
    petal.rotation.y = i * 2.4
    const layer = ball(
      petal,
      ['#af1124', '#de2430', '#f94843'][i % 3],
      0.117 - i * 0.007,
      0,
      0,
      0.049,
      0.126,
      0.103 - i * 0.003,
    )
    layer.rotation.z = -0.77 + i * 0.037
  }
  ball(plant, '#ff5141', 0.023, 0.95, 0, 0.064, 0.106, 0.064)
  bake(plant)
  const profile = [new T.Vector2(0.295, 0.24), new T.Vector2(0.295, 0.96)]
  for (let i = 1; i <= 16; i++)
    profile.push(new T.Vector2(0.295 * Math.cos((i * tau) / 64), 0.96 + 0.295 * Math.sin((i * tau) / 64)))
  const glass = new T.Mesh(
    new T.LatheGeometry(profile, 48),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `
      varying vec3 n;
      varying vec3 v;
      void main(){
        vec4 p = modelViewMatrix * vec4(position,1.);
        n = normalMatrix * normal;
        v = -p.xyz;
        gl_Position = projectionMatrix * p;
      }`,
      fragmentShader: `
      varying vec3 n;
      varying vec3 v;
      void main(){
        vec3 normal = normalize(n);
        float rim = pow(1. - abs(dot(normal,normalize(v))), 2.8);
        float glint = pow(max(0.,dot(normal, normalize(vec3(-.74,.12,.67)))),60.);
        gl_FragColor = vec4(.98,.90,.73,.055+.68*rim+.47*glint);
      }`,
    }),
  )
  const lid = group(garden)
  lid.add(glass)
  ball(lid, brass, 0, 1.282, 0, 0.047)
  glow(garden, 0, 0.9, 0.13, 0.72, 0.24, '#ff3828')
  return { garden, lid }
}

export function chair(parent) {
  const seat = group(parent)
  const wood = '#8b4424'
  for (const x of [-0.29, 0.29]) {
    for (const z of [-0.26, 0.26]) {
      rod(seat, wood, [x * 1.1, -0.04, z * 1.1], [x, 0.56, z], 0.047)
      rod(seat, brass, [x, 0.24, -0.27], [x, 0.24, 0.27], 0.021)
    }
    rod(seat, wood, [x, 0.47, -0.26], [x, 1.21, -0.39], 0.042)
    ball(seat, brass, x, 1.22, -0.39, 0.057)
  }
  for (let i = 0; i < 5; i++) {
    box(seat, i % 2 ? '#b56a32' : '#c77938', 0, 0.56, -0.265 + i * 0.13, 0.711, 0.066, 0.118)
  }
  for (const y of [0.89, 1.105])
    box(seat, '#bd6c37', 0, y, -0.329 - (y - 0.89) * 0.19, 0.644, 0.145, 0.049).rotation.x = -0.17
  box(seat, wood, 0, 0.28, 0.27, 0.621, 0.055, 0.049)
  bake(seat)
  return seat
}

export function volcano(parent, x, z, size, active) {
  const cone = group(parent, x, hill(x, z) - 0.04, z)
  cone.quaternion.setFromUnitVectors(
    new T.Vector3(0, 1, 0),
    new T.Vector3(x, cone.position.y + 2.4, z).normalize(),
  )
  cone.scale.setScalar(size)
  const rock = group(cone)
  const rings = [
    [0.78, -0.18],
    [0.63, 0.025],
    [0.43, 0.16],
    [0.31, 0.35],
    [0.215, 0.51],
    [0.147, 0.48],
    [0.108, 0.378],
  ]
  const faces = [],
    colors = []
  const tint = new T.Color()
  const profile = rings.map(([radius, y], level) =>
    Array.from({ length: 32 }, (_, i) => {
      const a = (i * tau) / 32
      const r = radius * (1 + 0.12 * Math.cos(a * 5) + 0.086 * Math.sin(a * 9) + random() * 0.065)
      return [r * Math.sin(a), y + 0.033 * Math.sin(3 * a) + random() * 0.037, r * Math.cos(a)]
    }),
  )
  for (let k = 0; k < rings.length - 1; k++)
    for (let i = 0; i < 32; i++) {
      const j = (i + 1) % 32
      const a = profile[k],
        b = profile[k + 1]
      faces.push(...a[i], ...a[j], ...b[i], ...b[i], ...a[j], ...b[j])
      tint
        .set(['#b48a58', '#ac7953', '#83503e', '#674038', '#c68957', '#47272a'][k])
        .multiplyScalar(0.68 + 0.5 * random())
      for (let n = 0; n < 6; n++) colors.push(tint.r, tint.g, tint.b)
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(faces, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  const ridge = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide }))
  ridge.castShadow = ridge.receiveShadow = true
  rock.add(ridge)
  drum(rock, active ? '#ff7324' : '#412e2c', 0, 0.42, 0, 0.14, 0.014, 0.14, 16, active)
  if (!active) return
  glow(cone, 0, 0.51, 0, 0.63, 0.9)
  const puffs = []
  for (let i = 0; i < 9; i++) {
    const puff = glow(cone, 0, 0, 0, 0.35, 0.45, '#ffeaca')

    puffs.push(puff)
  }
  return (t) =>
    puffs.forEach((p, i) => {
      const a = (i / 9 + t * 0.22) % 1
      p.position.set(
        a * a * 0.54 + 0.074 * Math.sin(a * 9 + t * 0.46),
        0.61 + a * 1.14,
        0.06 * Math.sin(a * 7),
      )
      p.scale.setScalar(0.32 + 0.59 * a)
      p.material.opacity = (1 - a) * 0.56
    })
}

export function lantern(parent) {
  const lamp = group(parent)
  const frame = group(lamp)
  for (const [y, r, h, top] of [
    [0.06, 0.39, 0.19, 0.34],
    [0.24, 0.26, 0.22, 0.2],
    [0.62, 0.157, 0.68, 0.121],
    [1.71, 0.083, 1.78, 0.064],
    [2.68, 0.137, 0.22, 0.155],
    [2.89, 0.19, 0.23, 0.43],
    [3.069, 0.472, 0.131, 0.437],
    [4.06, 0.65, 0.11, 0.55],
    [4.26, 0.58, 0.34, 0.113],
  ]) {
    drum(frame, iron, 0, y, 0, r, h, top, 8)
  }
  for (const y of [0.23, 0.96, 1.07, 2.47, 2.74, 3.1, 4.01])
    drum(frame, brass, 0, y, 0, y > 3 ? 0.5 : y < 0.4 ? 0.27 : 0.138, 0.038)
  ball(frame, brass, 0, 4.53, 0, 0.101)
  rod(frame, iron, [-0.68, 2.599, 0], [0.68, 2.599, 0], 0.036)
  for (let i = 0; i < 6; i++) {
    const a = (tau * i) / 6
    rod(
      frame,
      iron,
      [Math.sin(a) * 0.404, 3.097, 0.404 * Math.cos(a)],
      [Math.sin(a) * 0.535, 4, 0.535 * Math.cos(a)],
      0.029,
    )
  }
  bake(frame)
  const flame = drum(lamp, '#ffdf91', 0, 3.55, 0, 0.39, 0.875, 0.513, 6, true)
  flame.material = flame.material.clone()
  const aura = glow(lamp, 0, 3.58, 0.51, 4, 0.98)
  const pool = new T.PointLight('#ffb45c', 5, 6)
  pool.position.set(0, 3.42, 0.1)
  lamp.add(pool)
  return {
    lamp,
    set(value) {
      flame.material.color.setRGB(0.034 + value * 2, 0.05 + value * 0.9, 0.082 + value * 0.24)
      aura.material.opacity = value
      pool.intensity = value * 11
    },
  }
}

export function well(parent) {
  const frame = group(parent)
  const stones = ['#ae754f', '#bf8758', '#9a6745', '#cc9163']
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 18; i++) {
      const a = (tau * (i + (j % 2) * 0.5)) / 18
      const stone = box(
        frame,
        stones[Math.floor(4 * random())],
        0.97 * Math.sin(a),
        j * 0.182,
        0.97 * Math.cos(a),
        0.352,
        0.178,
        0.283,
      )
      stone.rotation.y = a
    }
  drum(frame, '#132838', 0, 0.17, 0, 0.87, 0.063)
  for (const x of [-0.96, 0.96]) {
    box(frame, oak, x, 1.53, 0, 0.154, 2.49, 0.157)
    rod(frame, oak, [x, 2.21, 0], [x * 0.5, 2.677, 0], 0.067)
    box(frame, brass, x, 1.06, 0, 0.166, 0.09, 0.165)
  }
  box(frame, oak, 0, 2.717, 0, 2.39, 0.164, 0.193)
  const wheel = group(parent, 0, 2.43, 0)
  hoop(wheel, oak, 0, 0, 0, 0.246, 0.051)
  for (let k = 0; k < 4; k++) box(wheel, brass, 0, 0, 0, 0.044, 0.496, 0.043).rotation.z = (k * tau) / 8
  drum(wheel, iron, 0, 0, 0, 0.079, 0.21).rotation.x = Math.PI / 2
  const pail = group(parent, -0.25, 0, 0)
  drum(pail, '#a56a38', 0, 0, 0, 0.195, 0.427, 0.241, 12)
  for (const y of [-0.16, 0.16]) drum(pail, iron, 0, y, 0, y < 0 ? 0.214 : 0.244, 0.044)
  hoop(pail, iron, 0, 0.21, 0, 0.215, 0.017)
  drum(pail, '#a6d3d6', 0, 0.22, 0, 0.226, 0.016, 0.226, 24, true)
  const reflection = glow(pail, 0, 0.252, 0.1, 0.82, 0.62)
  const rope = drum(parent, '#cc9c62', -0.25, 0, 0, 0.019, 1)
  rod(frame, '#cc9c62', [0.25, 2.43, 0], [0.85, 0.98, 0.16], 0.019)
  bake(frame)
  return {
    frame,
    pail,
    wheel,
    set(value, t) {
      pail.position.y = 0.19 + value * 1.24
      wheel.rotation.z = -value * 5
      rope.scale.y = 2.43 - pail.position.y - 0.42
      rope.position.y = 2.43 - rope.scale.y * 0.5
      reflection.material.opacity = value * (0.63 + 0.25 * Math.sin(t * 4))
    },
  }
}

// A passing flock seen on departure, a reference to chapter IX.
export function flock(parent) {
  const flock = group(parent)
  const wings = []
  for (let i = 0; i < 9; i++) {
    const bird = group(flock, (i - 4) * 0.41, -Math.abs(i - 4) * 0.139 + random() * 0.16, random() * 0.75)
    bird.rotation.y = 0.24
    for (const side of [-1, 1]) {
      const wing = group(bird)
      const feather = chip(wing, '#ffebbe', side * 0.115, 0.017, 0, 0.167, 0.023, 0.051)
      feather.rotation.z = side * 0.21
      wings.push({ wing, side, i })
    }
  }
  return (t) => {
    flock.position.set(((t * 0.59 + 9) % 26) - 13, 2.18 + Math.sin(t * 0.42) * 0.28, -4.4)
    for (const { wing, side, i } of wings)
      wing.rotation.z = side * (0.23 + 0.49 * Math.sin(t * 4.26 + i * 2.1))
  }
}

export function cockpit(plane) {
  const pilot = group(plane, 0, 0.024, -0.025)
  ball(pilot, oak, 0, 0, 0, 0.019, 0.024, 0.014)
  ball(pilot, '#efb274', 0, 0.024, 0, 0.017, 0.019, 0.017)
  ball(pilot, '#5b3625', 0, 0.033, -0.003, 0.019, 0.014, 0.019)
  for (const side of [-1, 1]) {
    ball(pilot, iron, 0.009 * side, 0.026, 0.015, 0.009, 0.007, 0.004)
    ball(pilot, '#acd5d8', 0.009 * side, 0.027, 0.018, 0.006, 0.004, 0.002)
    ball(pilot, oak, 0.017 * side, 0.025, 0, 0.004, 0.009, 0.008)
    box(pilot, '#b52d28', 0.079 * side, -0.007, 0.036, 0.009, 0.009, 0.056)
  }
  bake(pilot)
}
