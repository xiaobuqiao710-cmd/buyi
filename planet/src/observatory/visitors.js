import { ball, chip, rod, group, face, drum, bake } from './atelier.js'
import * as THREE from 'three'
const mat = (color) => new THREE.MeshStandardMaterial({ color })
const add = (group, items) => group.add(...items)
export function createPrince() {
  const g = new THREE.Group()
  const coat = mat('#3f6b52')
  const skin = mat('#e9c49d')
  const hair = mat('#e7bf62')
  const dark = mat('#2f3a34')
  const scarf = mat('#cf4a3a')

  const leg = new THREE.CylinderGeometry(0.011, 0.011, 0.085, 8)
  const l1 = new THREE.Mesh(leg, dark)
  l1.position.set(-0.02, 0.042, 0)
  const l2 = new THREE.Mesh(leg, dark)
  l2.position.set(0.02, 0.042, 0)
  add(g, [l1, l2])

  const body = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        [0.076, 0.071],
        [0.078, 0.08],
        [0.048, 0.157],
        [0.043, 0.175],
        [0.055, 0.217],
        [0.032, 0.231],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
      18,
    ),
    coat,
  )
  coat.side = THREE.DoubleSide
  g.add(body)
  drum(g, '#6a3922', 0, 0.161, 0, 0.048, 0.014)
  for (const side of [-1, 1]) {
    ball(g, '#492c28', 0.022 * side, 0.012, 0.008, 0.016, 0.013, 0.026)
    ball(g, '#f8c490', 0.083 * side, 0.116, 0.001, 0.011, 0.014, 0.012)
    face(g, '#79946a', [
      [0, 0.172, 0.05],
      [side * 0.039, 0.215, 0.036],
      [side * 0.012, 0.229, 0.043],
    ])
    for (let i = 0; i < 4; i++) ball(g, '#f2bc62', side * 0.014, 0.102 + 0.031 * i, 0.068 - 0.007 * i, 0.004)
  }
  const armGeo = new THREE.CylinderGeometry(0.016, 0.012, 0.105, 8)
  const a1 = new THREE.Mesh(armGeo, coat)
  a1.position.set(-0.062, 0.17, 0)
  a1.rotation.z = -0.42
  const a2 = new THREE.Mesh(armGeo, coat)
  a2.position.set(0.062, 0.17, 0)
  a2.rotation.z = 0.42
  add(g, [a1, a2])

  const neck = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.0095, 6, 14), scarf)
  neck.position.y = 0.232
  neck.rotation.x = Math.PI / 2
  g.add(neck)

  scarf.side = THREE.DoubleSide
  const ribbon = new THREE.PlaneGeometry(0.22, 0.031, 18, 1)
  ribbon.translate(-0.11, 0, 0)
  const tail = new THREE.Mesh(ribbon, scarf)
  tail.position.set(-0.023, 0.232, -0.02)
  g.add(tail)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), skin)
  head.position.y = 0.285
  g.add(head)

  ball(g, '#d99534', 0, 0.316, -0.009, 0.054, 0.037, 0.052)
  for (let i = 0; i < 19; i++) {
    const a = i * 2.4
    const lock = new THREE.Mesh(new THREE.ConeGeometry(0.019, 0.057, 5), hair)
    lock.position.set(0.041 * Math.cos(a), 0.316 + 0.018 * Math.sin(i * 8), 0.04 * Math.sin(a))
    lock.rotation.set(Math.sin(a) * 0.84, 0, -0.8 - Math.cos(a) * 0.74)
    g.add(lock)
  }
  for (const side of [-1, 1]) ball(g, '#de8563', side * 0.029, 0.276, 0.04, 0.008, 0.004, 0.003)
  const eyeGeo = new THREE.SphereGeometry(0.0055, 6, 6)
  const e1 = new THREE.Mesh(eyeGeo, dark)
  e1.position.set(-0.017, 0.288, 0.045)
  const e2 = new THREE.Mesh(eyeGeo, dark)
  e2.position.set(0.017, 0.288, 0.045)
  add(g, [e1, e2])

  return { group: g, tail }
}
export function createFox() {
  const g = new THREE.Group()
  const rust = '#ca5728',
    cream = '#ffe4ae',
    ink = '#352329'
  const body = group(g)
  const head = group(g, 0, 0.135, 0.049)
  const tail = group(g, 0, 0.076, -0.059)
  // Loft folded paper panels between cross-sections along the body axis.
  function shell(parent, rings, paint) {
    const loops = rings.map(([z, y, w, h]) =>
      Array.from({ length: 12 }, (_, i) => {
        const angle = (i * Math.PI) / 6
        return [Math.sin(angle) * w, y + Math.cos(angle) * h, z]
      }),
    )
    for (let i = 1; i < loops.length; i++)
      for (let j = 0; j < 12; j++) {
        const a = loops[i - 1],
          b = loops[i],
          k = (j + 1) % 12
        face(parent, paint(i, j), [a[j], b[j], b[k], a[j], b[k], a[k]])
      }
  }
  shell(
    body,
    [
      [-0.084, 0.074, 0, 0],
      [-0.054, 0.075, 0.038, 0.047],
      [0.014, 0.082, 0.035, 0.041],
      [0.048, 0.1, 0.032, 0.048],
      [0.066, 0.115, 0, 0],
    ],
    (i, j) => (i > 2 && j >= 3 && j < 9 ? cream : rust),
  )
  shell(
    head,
    [
      [-0.046, 0.004, 0, 0],
      [-0.023, 0.006, 0.046, 0.043],
      [0.007, 0.002, 0.055, 0.04],
      [0.032, -0.005, 0.032, 0.026],
      [0.067, -0.017, 0.008, 0.009],
    ],
    (i, j) => (j >= 3 && j < 9 ? cream : rust),
  )
  ball(head, ink, 0, -0.014, 0.067, 0.009, 0.007, 0.007)
  for (const side of [-1, 1]) {
    const ear = group(head, side * 0.029, 0.025, 0)
    ear.rotation.z = -side * 0.39
    drum(ear, rust, 0, 0.033, 0, 0.025, 0.078, 0.002, 4).scale.z = 0.54
    face(ear, '#642b26', [
      [-0.016, 0.005, 0.012],
      [0.016, 0.005, 0.012],
      [0, 0.063, 0.004],
    ])
    ball(head, ink, side * 0.025, 0.006, 0.037, 0.005, 0.0065, 0.004)
    ball(head, '#fff9d9', side * 0.024, 0.009, 0.041, 0.0017)
    for (const z of [-0.05, 0.036]) {
      rod(body, rust, [side * 0.021, 0.079, z], [side * 0.024, 0.033, z + 0.003], 0.012)
      rod(body, ink, [side * 0.024, 0.038, z + 0.003], [side * 0.024, 0.007, z + 0.01], 0.007)
      ball(body, ink, side * 0.024, 0.006, z + 0.015, 0.009, 0.007, 0.015)
    }
  }
  shell(
    tail,
    [
      [0, 0, 0.013, 0.012],
      [-0.034, 0.009, 0.026, 0.026],
      [-0.087, 0.037, 0.033, 0.039],
      [-0.124, 0.065, 0.023, 0.027],
      [-0.168, 0.095, 0, 0],
    ],
    (i) => (i === 4 ? cream : rust),
  )
  for (const part of [head, body, tail]) bake(part)
  g.userData = { head, tail }
  return g
}
export function createPlane() {
  const g = new THREE.Group()
  const bodyMat = mat('#dfd3b8')
  const redMat = mat('#b8452f')

  const fus = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.17, 8), bodyMat)
  fus.rotation.x = Math.PI / 2
  g.add(fus)
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.04, 8), redMat)
  nose.rotation.x = Math.PI / 2
  nose.position.z = 0.105
  g.add(nose)

  const wing = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.008, 0.055), bodyMat)
  wing.position.set(0, 0.012, 0.01)
  g.add(wing)
  const tailWing = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.006, 0.03), bodyMat)
  tailWing.position.set(0, 0.018, -0.075)
  g.add(tailWing)
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.05, 0.035), redMat)
  fin.position.set(0, 0.035, -0.078)
  g.add(fin)

  const prop = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.008, 0.004), mat('#6b6252'))
  prop.position.z = 0.128
  g.add(prop)
  const hub = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), redMat)
  hub.position.z = 0.128
  g.add(hub)

  g.userData.prop = prop
  g.scale.setScalar(1.5)
  return g
}
