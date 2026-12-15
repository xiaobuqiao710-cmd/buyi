import * as T from 'three'
import { group, random, tau, chip, rod, ball, bake } from './atelier.js'

// The upper surface and the props use the same elevation function.
function ripple(x, y, z) {
  return (
    0.052 * Math.sin(3 * x + z) * Math.sin(4 * z + y) +
    0.022 * Math.sin(8 * y - 3 * x) * Math.cos(z * 8 + x) +
    0.009 * Math.cos(x * 19 + z * 16)
  )
}
export function hill(x, z, r = 2.4) {
  const y = Math.sqrt(Math.max(0, r * r - x * x - z * z))
  return y - r + (ripple(x, y, z) * y) / r
}
export function asteroid(parent, r, ground, subsoil) {
  const geo = new T.SphereGeometry(r, 112, 84)
  const p = geo.attributes.position,
    colors = []
  const c = new T.Color(),
    top = new T.Color(ground),
    base = new T.Color(subsoil)
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const drift = ripple(x, y, z)
    const m = 1 + drift / r
    p.setXYZ(i, x, y * m - r, z)
    const seam = 0.094 * Math.sin(x * 5 + y * 2) + drift * 1.4 + 0.043 * Math.cos(14 * z + 6 * y)
    const crust = T.MathUtils.smoothstep(y / r + seam, 0.32, 0.94)
    c.copy(base).lerp(top, crust)
    const grain = 0.9 + random() * 0.22 + drift * 1.2 + 0.052 * Math.sin(19 * y + 7 * x + 6 * z)
    c.multiplyScalar(grain)
    colors.push(c.r, c.g, c.b)
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  const rock = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 }))
  rock.receiveShadow = true
  parent.add(rock)
  const marks = group(parent)
  for (let i = 0; i < 320; i++) {
    const y = (random() * 2 - 1) * r,
      a = random() * tau
    const span = Math.sqrt(r * r - y * y)
    const x = Math.cos(a) * span,
      z = Math.sin(a) * span
    const size = 0.018 + random() ** 4 * r * 0.058
    const stone = chip(
      marks,
      y > r * 0.66 ? '#a97045' : i % 3 ? subsoil : '#7b5344',
      x,
      y - r,
      z,
      size,
      size * 0.67,
      size * 1.25,
    )
    stone.rotation.set(a, i, 0.3)
  }
  bake(marks)
  return rock
}

export function tufts(parent, r, count) {
  const plants = group(parent)
  for (let i = 0; i < count; i++) {
    const a = random() * tau,
      span = Math.sqrt(random()) * r * 0.97
    const x = span * Math.sin(a),
      z = span * Math.cos(a),
      y = hill(x, z, r)
    const tuft = group(plants, x, y - 0.013, z)
    tuft.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(x, y + r, z).normalize())
    const height = 0.03 + 0.13 * random()
    for (let j = -1; j < 2; j++) {
      const blade = chip(
        tuft,
        i % 4 ? '#cea044' : '#827838',
        j * 0.025,
        height * 0.45,
        0,
        0.012,
        height * 0.62,
        0.016,
      )
      blade.rotation.z = -j * 0.39
    }
    if (i % 11 === 0) chip(tuft, '#fff1b4', 0, height, 0, 0.032, 0.026, 0.031)
  }
  bake(plants)
}

export function wheat(parent) {
  const positions = [],
    heights = [],
    colors = []
  const color = new T.Color()
  const blade = (x, y, z, h, w, shade) => {
    color.set(shade)
    for (const [dx, dy, k] of [
      [-w, 0, 0.55],
      [w, 0, 0.8],
      [0, h, 1.3],
    ]) {
      positions.push(x + dx, y + dy, z)
      colors.push(color.r * k, color.g * k, color.b * k)
      heights.push(dy / h)
    }
  }
  for (let i = 0; i < 14500; i++) {
    const a = random() * tau,
      radius = Math.sqrt(random()) * 9.6
    const x = Math.sin(a) * radius,
      z = Math.cos(a) * radius
    if (Math.abs(x - Math.sin(z * 1.4) * 0.18) < 0.41 && z > -1.3) continue
    const y = -0.035
    const h = 0.72 + random() * 0.51
    const shade = i % 4 ? '#f2b64f' : '#c5822e'
    blade(x, y, z, h, 0.008, shade)
    blade(x + 0.026, y, z, h * 0.72, 0.034, '#bf8b34')
    for (let j = 0; j < 6; j++) {
      const tip = 0.74 + j * 0.045

      const sign = j % 2 ? 1 : -1
      const seed = [
        [0, 0],
        [sign * 0.022, 0.042],
        [sign * 0.032, 0.109],
        [sign * 0.005, 0.065],
      ]
      color.set(j % 2 ? '#edac3e' : '#ffdb83')
      for (const n of [0, 1, 2, 0, 2, 3]) {
        const [dx, dy] = seed[n]
        positions.push(x + dx, y + h * (tip + dy), z + (n === 1 ? 0.012 : 0))
        colors.push(color.r, color.g, color.b)
        heights.push(tip + dy)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setAttribute('tip', new T.Float32BufferAttribute(heights, 1))
  geo.computeVertexNormals()
  const wind = { value: 0 }
  const straw = new T.MeshStandardMaterial({ side: T.DoubleSide, vertexColors: true })
  straw.onBeforeCompile = (shader) => {
    shader.uniforms.wind = wind
    shader.vertexShader =
      'uniform float wind; attribute float tip;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
     #include <begin_vertex>
     float sway=.12*sin(2.4*wind+position.x*1.8+position.z*1.1)+.049*sin(3.*wind+position.z*3.);
     transformed.x+=tip*tip*(sway+.08);
   `,
      )
  }
  const field = new T.Mesh(geo, straw)
  field.receiveShadow = true
  parent.add(field)
  return wind
}

export function appleTree(parent) {
  const tree = group(parent, -2.45, 0, -3.8)
  tree.scale.setScalar(0.82)
  const branch = (a, b, r) => rod(tree, '#613628', a, b, r)
  branch([0, 0, 0], [0.28, 1.19, 0], 0.188)
  branch([0.28, 1.15, 0], [0.04, 2.17, -0.08], 0.145)
  for (let i = 0; i < 14; i++) {
    const a = (tau * i) / 14,
      x = 1.29 * Math.cos(a),
      z = Math.sin(a)
    const y = 2.03 + random() * 0.73
    branch([0.17, 1.18 + random() * 0.51, 0], [x * 0.83, y, z * 0.8], 0.071)
    chip(tree, i % 3 ? '#859052' : '#ad9f42', x, y, z, 0.74, 0.52, 0.65).rotation.y = a
    for (let j = 0; j < 41; j++) {
      const direction = random() * tau,
        v = random() * 2 - 1,
        s = Math.sqrt(1 - v * v)
      const px = x + 0.68 * s * Math.cos(direction),
        py = y + 0.48 * v,
        pz = z + 0.62 * s * Math.sin(direction)
      chip(
        tree,
        ['#84954b', '#63773c', '#b9b658', '#a9aa47'][j % 4],
        px,
        py,
        pz,
        0.198,
        0.099,
        0.159,
      ).rotation.set(a, direction, v)
    }
    chip(tree, '#a4a34e', x * 0.58, y + 0.41, z * 0.54, 0.88, 0.69, 0.79).rotation.z = a
    for (let k = 0; k < 3; k++)
      ball(tree, '#a5381e', x + random() * 0.53 - 0.265, y - 0.441, z + random() * 0.43, 0.086)
  }
  bake(tree)
}

export function dunes(parent) {
  const desert = group(parent)
  for (let i = 0; i < 3; i++) {
    const ring = new T.PlaneGeometry(52, 2, 180, 1)
    const pos = ring.attributes.position
    for (let k = 0; k < pos.count; k++) {
      const x = pos.getX(k)
      const y =
        pos.getY(k) > 0
          ? -0.58 + i * 0.32 + 0.61 * Math.sin(0.51 * x + 4 * i) + 0.22 * Math.cos(0.94 * x + 3 * i)
          : -10
      pos.setXYZ(k, x, y, -6.3 - i * 2.97)
    }
    const ridge = new T.Mesh(
      ring,
      new T.MeshBasicMaterial({ color: ['#a86648', '#c5835a', '#df9e78'][i], side: T.DoubleSide }),
    )
    desert.add(ridge)
  }
  return desert
}
