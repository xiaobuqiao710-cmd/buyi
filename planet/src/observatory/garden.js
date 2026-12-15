import * as T from 'three'
import {
  random,
  tau,
  group,
  drum,
  rod,
  ball,
  box,
  chip,
  bake,
  glow,
  brass,
  oak,
  iron,
  fire,
} from './atelier.js'

function hill(x, z) {
  return (
    Math.sqrt(Math.max(0, 5.4 ** 2 - x * x - z * z)) -
    4.92 +
    0.068 * Math.sin(x * 3 + z) * Math.cos(z * 2.6) +
    0.038 * Math.cos(z * 5 + x)
  )
}
function trail(z) {
  return 0.19 + Math.sin((z - 1.1) * 2.06) * 0.48 - z * 0.22
}

export function meadow(parent) {
  const land = new T.SphereGeometry(5.4, 128, 68)
  const colors = []
  const vertices = land.attributes.position
  const tint = new T.Color()
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i),
      z = vertices.getZ(i),
      y = vertices.getY(i)
    vertices.setY(i, y > 0 ? hill(x, z) : y - 4.92)
    const value = Math.sin(x * 2 + z) * 0.09 + Math.cos(z * 4 - x) * 0.038 + random() * 0.06
    tint.setHSL(0.095 + value * 0.26, 0.43, Math.max(0.11, 0.38 + value - (5.4 - y) * 0.085))
    colors.push(tint.r, tint.g, tint.b)
  }
  land.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  land.computeVertexNormals()
  const mesh = new T.Mesh(land, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 }))
  mesh.receiveShadow = true
  parent.add(mesh)
  const details = group(parent)
  const grass = [],
    shades = []
  function blade(x, y, z, angle, length, width, shade) {
    const dx = width * Math.cos(angle),
      dz = width * Math.sin(angle)
    grass.push(
      x - dx,
      y,
      z - dz,
      x + dx,
      y,
      z + dz,
      x + length * 0.46 * Math.sin(angle),
      y + length,
      z + length * 0.42 * Math.cos(angle),
    )
    tint.set(shade)
    for (const f of [0.36, 0.54, 1.4]) shades.push(tint.r * f, tint.g * f, tint.b * f)
  }
  const straws = ['#d78831', '#e1a443', '#ddad54', '#907637', '#847438', '#8f913f', '#d7a759']
  for (let i = 0; i < 26500; i++) {
    const x = random() * 10 - 5,
      z = random() * 8 - 3.5
    if (x * x + z * z > 24 || (z > 1 && Math.abs(x - trail(z)) < 0.34 + random() * 0.2)) continue
    const y = hill(x, z) - 0.014
    const s = 0.059 + random() * 0.166
    const shade = straws[Math.floor(random() * straws.length)]
    blade(x, y, z, random() * tau, s, s * 0.071, shade)
    if (i % 5 === 0) blade(x, y, z, random() * tau, s * 1.2, s * 0.083, shade)
    if (i % 62 === 0) {
      const head = random() > 0.47 ? '#f1cc80' : random() < 0.54 ? '#b93620' : '#df602b'
      rod(details, '#697241', [x, y, z], [x + 0.055, y + s + 0.079, z], 0.007)
      for (let k = 0; k < 4; k++) {
        const angle = (k * tau) / 4
        chip(
          details,
          head,
          x + 0.055 + 0.034 * Math.cos(angle),
          y + s + 0.08,
          z + 0.036 * Math.sin(angle),
          0.043,
          0.033,
          0.042,
        )
      }
      chip(details, '#ffad24', x + 0.055, y + s + 0.109, z, 0.022, 0.022, 0.022)
    }
    if (i % 85 === 0) chip(details, '#926943', x, y, z, s * 0.88, s * 0.52, s * 0.73)
  }
  const field = new T.BufferGeometry()
  field.setAttribute('position', new T.Float32BufferAttribute(grass, 3))
  field.setAttribute('color', new T.Float32BufferAttribute(shades, 3))
  field.computeVertexNormals()
  const time = { value: 0 }
  const straw = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide })
  straw.onBeforeCompile = (shader) => {
    shader.uniforms.wind = time
    shader.vertexShader =
      'uniform float wind;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      float tip = step(1.5,mod(float(gl_VertexID),3.0));
      transformed.x += tip * .048 * sin(wind * 1.35 + position.x * 2.4 + position.z * 1.84);
    `,
      )
  }
  const fieldMesh = new T.Mesh(field, straw)
  fieldMesh.receiveShadow = true
  parent.add(fieldMesh)
  for (let i = 0; i < 16; i++) {
    const z = 1.44 + i * 0.204,
      x = trail(z)
    const step = chip(details, i % 3 ? '#e5b57d' : '#d49b68', x, hill(x, z) + 0.017, z, 0.48, 0.059, 0.23)
    step.rotation.x = Math.asin(z / 5.4)
    step.rotation.y = 0.3 * Math.sin(z * 2)
  }
  for (const [x, z] of [
    [-0.92, 1.85],
    [2.56, 0.24],
    [-2.74, 0.16],
    [-1.6, 3.1],
  ]) {
    const y = hill(x, z)
    drum(details, iron, x, y + 0.34, z, 0.032, 0.78)
    drum(details, brass, x, y + 0.63, z, 0.126, 0.078)
    drum(details, fire, x, y + 0.77, z, 0.085, 0.222, 0.089, 6, true)
    drum(details, iron, x, y + 0.946, z, 0.164, 0.144, 0.024, 6)
    for (let k = 0; k < 3; k++) {
      const a = (k * tau) / 3
      drum(details, iron, x + 0.09 * Math.cos(a), y + 0.775, z + 0.09 * Math.sin(a), 0.01, 0.255)
    }
    glow(parent, x, y + 0.77, z, 1.37, 0.92)
  }
  // A fence bends with the horizon.
  let last
  for (let i = 0; i < 19; i++) {
    const a = i * 0.174 - 0.09,
      x = 3.32 * Math.cos(a),
      z = -3.32 * Math.sin(a)
    const y = hill(x, z)
    box(details, oak, x, y + 0.31, z, 0.097, 0.75, 0.103).rotation.z = -x * 0.07
    if (last)
      for (const height of [0.24, 0.51])
        rod(details, oak, [x, y + height, z], [last.x, last.y + height, last.z], 0.039)
    last = { x, y, z }
  }
  bake(details)
  return time
}
