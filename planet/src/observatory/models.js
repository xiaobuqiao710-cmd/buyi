import * as T from 'three'
import {
  group,
  drum,
  box,
  ball,
  hoop,
  rod,
  face,
  bake,
  glow,
  tau,
  gold,
  iron,
  oak,
  plaster,
  brass,
  slate,
  fire,
} from './atelier.js'

function port(g, x, y, z, r) {
  const frame = group(g, x, y, z)
  drum(frame, iron, 0, 0, 0, r, 0.11).rotation.x = Math.PI / 2
  drum(frame, fire, 0, 0, 0.063, r * 0.84, 0.024, r * 0.84, 32, true).rotation.x = Math.PI / 2
  hoop(frame, brass, 0, 0, 0.08, r * 0.9, r * 0.084)
  for (const a of [0, Math.PI / 2]) box(frame, oak, 0, 0, 0.09, r * 0.092, r * 1.67, 0.028).rotation.z = a
  for (let i = 0; i < 8; i++)
    ball(frame, gold, Math.cos((i * tau) / 8) * r * 0.92, Math.sin((i * tau) / 8) * r * 0.92, 0.105, 0.014)
}

function balcony(g, y, r, count) {
  drum(g, oak, 0, y, 0, r, 0.13)
  drum(g, brass, 0, y + 0.055, 0, r + 0.018, 0.035)
  for (let i = 0; i < count; i++) {
    const a = (i * tau) / count
    const post = group(g)
    post.rotation.y = a
    drum(post, iron, 0, y + 0.21, r - 0.025, 0.016, 0.34, 0.016, 6)
    ball(post, gold, 0, y + 0.39, r - 0.025, 0.027)
    if (i % 2 === 0) rod(post, oak, [0, y - 0.33, 0.67 * r], [0, y - 0.05, r * 0.96], 0.036)
  }
  for (const dy of [0.18, 0.37])
    hoop(g, dy > 0.2 ? brass : iron, 0, y + dy, 0, r - 0.025, 0.019).rotation.x = Math.PI / 2
}

export function telescope(parent, x, y, z, scale) {
  const g = group(parent, x, y, z)
  g.scale.setScalar(scale)
  for (let i = 0; i < 3; i++) {
    const arm = group(g)
    arm.rotation.y = (i * tau) / 3
    rod(arm, oak, [0, 0, 0.52], [0, 1.13, 0], 0.048)
    rod(arm, brass, [0, 0.5, 0.3], [0, 0.5, 0], 0.024)
    drum(arm, iron, 0, 0.035, 0.52, 0.066, 0.09)
  }
  ball(g, brass, 0, 1.08, 0, 0.138)
  const scope = group(g, 0, 1.21, 0)
  scope.rotation.z = -1.12
  drum(scope, slate, 0, 0, 0, 0.135, 1.45, 0.196)
  drum(scope, brass, 0, 0.57, 0, 0.208, 0.38, 0.22)
  drum(scope, iron, 0, 0.77, 0, 0.183, 0.02)
  drum(scope, '#a6d5db', 0, 0.785, 0, 0.14, 0.008)
  drum(scope, brass, 0, -0.84, 0, 0.065, 0.24, 0.092)
  drum(scope, iron, 0, -0.96, 0, 0.09, 0.052)
  for (const d of [-0.68, -0.52, 0, 0.38, 0.72]) drum(scope, gold, 0, d, 0, 0.183 + d * 0.06, 0.036)
  rod(scope, oak, [0, 0.17, 0], [0, 0.17, 0.23], 0.03)
  drum(scope, brass, 0, 0.1, 0.245, 0.043, 0.42)
  return g
}

export function observatory(parent) {
  const home = group(parent, 0.34, 0.24, -0.32)
  home.rotation.y = -0.32
  const g = group(home)
  drum(g, '#714530', 0, 0.18, 0, 1.1, 0.54, 1)
  drum(g, plaster, 0, 1.13, 0, 0.985, 1.85, 0.77, 48)
  for (const [y, r] of [
    [0.44, 0.988],
    [0.54, 0.964],
    [1.81, 0.845],
    [1.93, 0.866],
  ])
    drum(g, oak, 0, y, 0, r, 0.042)
  for (let i = 0; i < 12; i++) {
    const bay = group(g)
    bay.rotation.y = (i * tau) / 12
    if (i % 2) {
      rod(bay, oak, [0, 0.4, 0.954], [0, 1.92, 0.795], 0.044)
      box(bay, brass, 0, 1.68, 0.84, 0.107, 0.11, 0.094)
    } else if (i) {
      port(bay, 0, 1.15, 0.899, 0.24)
    }
  }
  // Arched door with individually fitted cedar boards.
  for (let i = -4; i <= 4; i++) {
    const x = i * 0.078
    const height = 0.9 + Math.sqrt(0.36 ** 2 - x * x)
    box(g, i % 2 ? '#833c22' : '#974b28', x, 0.24 + height / 2, 0.981, 0.075, height, 0.092)
  }
  const arch = new T.Mesh(
    new T.TorusGeometry(0.37, 0.055, 8, 36, Math.PI),
    new T.MeshStandardMaterial({ color: oak }),
  )
  arch.position.set(0, 1.14, 1.023)
  g.add(arch)
  for (const x of [-0.37, 0.37]) box(g, oak, x, 0.69, 1.02, 0.105, 0.92, 0.112)
  port(g, 0, 1.12, 1.038, 0.185)
  ball(g, gold, 0.223, 0.714, 1.059, 0.048)
  for (let i = 0; i < 4; i++)
    box(g, '#b78f65', 0, 0.28 - i * 0.067, 1.1 + i * 0.17, 1.02 + i * 0.088, 0.12, 0.24)
  balcony(g, 1.96, 1.19, 24)
  drum(g, iron, 0, 2.44, 0, 0.79, 0.89)
  for (let i = 0; i < 14; i++) {
    const bay = group(g)
    bay.rotation.y = (i * tau) / 14
    box(bay, i % 3 ? '#ffb554' : '#ffe397', 0, 2.5, 0.79, 0.309, 0.644, 0.032, true)
    box(bay, oak, 0, 2.51, 0.82, 0.022, 0.65, 0.038)
    box(bay, oak, 0, 2.55, 0.82, 0.32, 0.024, 0.038)
    box(bay, brass, 0.174, 2.49, 0.78, 0.043, 0.75, 0.055)
  }
  for (const y of [2.15, 2.82, 2.92]) drum(g, brass, 0, y, 0, 0.868, 0.046)
  drum(g, slate, 0, 2.96, 0, 1.06, 0.125, 0.92)
  // Patinated copper dome, with brass seams following the curvature.
  const dome = ball(g, slate, 0, 2.95, 0, 0.921, 0.804, 0.921)
  dome.geometry = new T.SphereGeometry(1, 48, 16, 0, tau, 0, Math.PI / 2)
  for (let i = 0; i < 12; i++) {
    const rib = group(g)
    rib.rotation.y = (i * tau) / 12
    const curve = new T.Mesh(
      new T.TorusGeometry(0.932, 0.016, 5, 18, Math.PI / 2),
      new T.MeshStandardMaterial({ color: brass }),
    )
    curve.position.y = 2.95
    curve.scale.y = 0.87
    rib.add(curve)
  }
  for (let i = 0; i < 12; i++) {
    const motif = group(g)
    motif.rotation.y = ((i + 0.5) * tau) / 12
    const star = group(motif, 0, 3.335, 0.818)
    star.rotation.x = -0.55
    for (let k = 0; k < 4; k++) {
      const ray = group(star)
      ray.rotation.z = (k * tau) / 4
      face(
        ray,
        gold,
        [
          [-0.032, 0, 0],
          [0.032, 0, 0],
          [0, k % 2 ? 0.081 : 0.126, 0],
        ],
        true,
      )
    }
  }
  drum(g, brass, 0, 3.755, 0, 0.179, 0.12, 0.098)
  drum(g, iron, 0, 3.995, 0, 0.022, 0.55)
  ball(g, gold, 0, 4.28, 0, 0.058)
  face(g, '#bd4431', [
    [0, 4.21, 0],
    [0.56, 4.12, 0.035],
    [0, 3.963, 0],
  ])
  // A smaller timber reading room with a curved shingled roof.
  const annex = group(g, -1.02, 0.01, 0.04)
  annex.rotation.y = -0.48
  drum(annex, '#e9b777', 0, 0.65, 0, 0.64, 1.42, 0.587, 12)
  for (let i = 0; i < 7; i++) {
    const r = 0.806 * Math.pow(1 - i / 7, 1.33)
    drum(annex, i % 2 ? '#96452c' : '#b55631', 0, 1.41 + i * 0.122, 0, r, 0.162, r * 0.77, 18)
  }
  ball(annex, brass, 0, 2.26, 0, 0.075)
  port(annex, 0, 0.836, 0.578, 0.271)
  for (let i = 0; i < 6; i++) {
    const beam = group(annex)
    beam.rotation.y = ((i + 0.5) * tau) / 6
    box(beam, oak, 0, 0.7, 0.591, 0.075, 1.3, 0.081)
  }
  bake(g)
  glow(home, 0, 2.52, 0.92, 2.35, 0.52)
  glow(home, 0.06, 1.14, 1.25, 0.94, 0.43)
  glow(home, -1.28, 0.89, 0.66, 1.18, 0.57)
  const light = new T.PointLight('#ff9b40', 3.8, 3.3)
  light.position.set(-0.4, 1.1, 1.51)
  home.add(light)
  return home
}

export function balloon(parent) {
  const air = group(parent, -3.49, 2.63, -0.72)
  const g = group(air)
  const profile = [
    [-0.91, 0.145],
    [-0.72, 0.24],
    [-0.45, 0.505],
    [-0.16, 0.697],
    [0.12, 0.76],
    [0.38, 0.707],
    [0.6, 0.55],
    [0.755, 0.3],
    [0.79, 0.05],
  ]
  for (let i = 0; i < 12; i++) {
    function point(k, s) {
      const [y, r] = profile[k],
        a = ((i + s) * tau) / 12
      const radius = r * (1 + 0.048 * Math.sin(s * Math.PI))
      return [Math.sin(a) * radius, y, Math.cos(a) * radius]
    }
    const patches = []
    for (let j = 0; j < profile.length - 1; j++) {
      rod(g, '#885633', point(j, 0), point(j + 1, 0), 0.007)
      for (let k = 0; k < 4; k++) {
        const a = point(j, k / 4),
          b = point(j, (k + 1) / 4)
        const c = point(j + 1, k / 4),
          d = point(j + 1, (k + 1) / 4)
        patches.push(a, b, c, c, b, d)
      }
    }
    face(g, i % 2 ? '#d65334' : '#ffe2ac', patches)
    if (i % 3 === 0)
      rod(
        g,
        oak,
        point(1, 0),
        [Math.sin((i * tau) / 12) * 0.145, -1.27, Math.cos((i * tau) / 12) * 0.145],
        0.01,
      )
  }
  drum(g, brass, 0, -0.9, 0, 0.17, 0.08)
  drum(g, oak, 0, -1.36, 0, 0.14, 0.24, 0.19, 10)
  for (const y of [-1.45, -1.31, -1.24]) drum(g, brass, 0, y, 0, y < -1.4 ? 0.161 : 0.197, 0.028)
  ball(g, fire, 0, -1.05, 0, 0.047, 0.108, 0.047, true)
  bake(g)
  glow(air, 0, -1.04, 0, 0.97, 0.77)
  return air
}

export function library(parent) {
  const stack = group(parent, -1.87, 0.14, 1.14)
  stack.rotation.y = 0.51
  for (let i = 0; i < 3; i++) {
    const book = group(stack, 0, 0.12 + i * 0.207, 0)
    book.rotation.y = [0.12, -0.23, 0.08][i]
    const leather = ['#863723', '#154957', '#952d20'][i]
    box(book, plaster, 0, 0, 0, 1.04, 0.17, 0.7)
    for (const y of [-0.09, 0.09]) box(book, leather, 0, y, 0, 1.1, 0.043, 0.74)
    box(book, leather, 0, 0, 0.361, 1.1, 0.21, 0.074)
    for (const x of [-0.45, -0.365, 0.365, 0.45]) box(book, brass, x, 0, 0.405, 0.026, 0.204, 0.015)
    box(book, brass, 0, 0, 0.402, 0.4, 0.096, 0.019)
  }
  const jar = group(stack, 0, 0.66, 0)
  drum(jar, brass, 0, 0.059, 0, 0.273, 0.106, 0.259)
  drum(jar, '#ffca68', 0, 0.34, 0, 0.192, 0.463, 0.162, 8, true)
  for (let i = 0; i < 6; i++) {
    const bar = group(jar)
    bar.rotation.y = (i * tau) / 6
    rod(bar, iron, [0, 0.08, 0.201], [0, 0.59, 0.18], 0.018)
  }
  drum(jar, iron, 0, 0.644, 0, 0.254, 0.167, 0.121)
  hoop(jar, brass, 0, 0.81, 0, 0.1, 0.021)
  bake(stack)
  glow(stack, 0, 1, 0.205, 1.5, 0.85)
  return stack
}

// The bell jar uses a view-dependent reflection so its silhouette stays clear
// without an environment map or a second render of the scene.
export function rose(parent) {
  const garden = group(parent, 0.81, -0.24, 2.66)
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
  garden.add(glass)
  ball(garden, brass, 0, 1.282, 0, 0.047)
  glow(garden, 0, 0.9, 0.13, 0.72, 0.24, '#ff3828')
  return garden
}
