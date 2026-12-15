import * as T from 'three'

export const tau = Math.PI * 2
export const random = T.MathUtils.seededRandom
export const brass = '#cd8842',
  gold = '#ffcb75',
  iron = '#243441',
  oak = '#733b24'
export const plaster = '#f2c890',
  slate = '#205064',
  fire = '#ffca6b'

export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}

const materials = new Map()
function piece(parent, geo, color, x, y, z, luminous = false) {
  const key = color + luminous
  if (!materials.has(key)) {
    const Shader = luminous ? T.MeshBasicMaterial : T.MeshStandardMaterial
    materials.set(key, new Shader({ color }))
  }
  const item = new T.Mesh(geo, materials.get(key))
  item.position.set(x, y, z)
  parent.add(item)
  return item
}

const cube = new T.BoxGeometry()
const sphere = new T.SphereGeometry(1, 16, 12)
const pebble = new T.IcosahedronGeometry(1, 0)
export function box(g, c, x, y, z, w, h, d, lit) {
  const object = piece(g, cube, c, x, y, z, lit)
  object.scale.set(w, h, d)
  return object
}
export function ball(g, c, x, y, z, w, h = w, d = w, lit) {
  const object = piece(g, sphere, c, x, y, z, lit)
  object.scale.set(w, h, d)
  return object
}
export function chip(g, c, x, y, z, w, h, d) {
  const object = piece(g, pebble, c, x, y, z)
  object.scale.set(w, h, d)
  return object
}
export function drum(g, c, x, y, z, r, h, top = r, n = 32, lit) {
  return piece(g, new T.CylinderGeometry(top, r, h, n), c, x, y, z, lit)
}
export function hoop(g, c, x, y, z, r, t) {
  return piece(g, new T.TorusGeometry(r, t, 6, 40), c, x, y, z)
}
export function rod(g, c, a, b, r) {
  const start = new T.Vector3(...a),
    end = new T.Vector3(...b)
  const mid = start.clone().lerp(end, 0.5)
  const obj = drum(g, c, ...mid.toArray(), r, start.distanceTo(end), r, 7)
  obj.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), end.sub(start).normalize())
  return obj
}
export function face(g, c, vertices, lit = false) {
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices.flat(), 3))
  geo.computeVertexNormals()
  return piece(g, geo, c, 0, 0, 0, lit)
}

// Bake the miniature into two draw calls, retaining the moving assemblies separately.
export function bake(g) {
  g.updateWorldMatrix(true, true)
  const local = g.matrixWorld.clone().invert()
  const transform = new T.Matrix4(),
    normals = new T.Matrix3(),
    v = new T.Vector3()
  const batches = [[], []]
  g.traverse((obj) => {
    if (obj.isMesh) batches[Number(!!obj.material.isMeshBasicMaterial)].push(obj)
  })
  g.clear()
  batches.forEach((items, lit) => {
    if (!items.length) return
    const size = items.reduce(
      (n, { geometry }) => n + (geometry.index ?? geometry.attributes.position).count,
      0,
    )
    const positions = new Float32Array(size * 3),
      colors = new Float32Array(size * 3),
      directions = new Float32Array(size * 3)
    let offset = 0
    for (const obj of items) {
      transform.multiplyMatrices(local, obj.matrixWorld)
      normals.getNormalMatrix(transform)
      const { index, attributes } = obj.geometry
      for (let i = 0; i < (index ?? attributes.position).count; i++) {
        const j = index ? index.getX(i) : i
        v.fromBufferAttribute(attributes.position, j).applyMatrix4(transform).toArray(positions, offset)
        v.fromBufferAttribute(attributes.normal, j).applyNormalMatrix(normals).toArray(directions, offset)
        obj.material.color.toArray(colors, offset)
        offset += 3
      }
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.BufferAttribute(positions, 3))
    geo.setAttribute('normal', new T.BufferAttribute(directions, 3))
    geo.setAttribute('color', new T.BufferAttribute(colors, 3))
    const Shader = lit ? T.MeshBasicMaterial : T.MeshStandardMaterial
    const mesh = new T.Mesh(geo, new Shader({ vertexColors: true, side: T.DoubleSide }))
    mesh.castShadow = mesh.receiveShadow = !lit
    g.add(mesh)
  })
  return g
}

let halo
export function glow(g, x, y, z, size, opacity = 0.6, color = '#ffa245') {
  if (!halo) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 128
    const ctx = canvas.getContext('2d')
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [r, a] of [
      [0, 1],
      [0.08, 0.8],
      [0.26, 0.29],
      [0.6, 0.065],
      [1, 0],
    ])
      grad.addColorStop(r, 'rgba(255,255,255,' + a + ')')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 128, 128)
    halo = new T.CanvasTexture(canvas)
  }
  const sprite = new T.Sprite(
    new T.SpriteMaterial({
      map: halo,
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  sprite.position.set(x, y, z)
  sprite.scale.setScalar(size)
  g.add(sprite)
  return sprite
}
