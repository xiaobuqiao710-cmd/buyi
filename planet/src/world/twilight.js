import * as THREE from 'three'

// The sun descends on the same side as the key light.
export function twilightSky(scene) {
  const uniforms = { descent: { value: 0 }, aspect: { value: 1 } }
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms,
    vertexShader: `
      varying vec2 screen;
      void main() {
        screen = position.xy;
        gl_Position = vec4(position.xy, 0., 1.);
      }`,
    fragmentShader: `
      varying vec2 screen;
      uniform float descent;
      uniform float aspect;
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      void main() {
        vec2 p = vec2(screen.x * aspect, screen.y);
        vec2 sun = vec2(min(aspect * .76, 1.26), mix(.55, -.25, descent));
        float d = length(p - sun);
        vec3 color = vec3(.018, .027, .052);
        color += vec3(.035, .052, .086) * exp(-2.1 * abs(p.y + .28));
        color += vec3(.32, .17, .10) * exp(-2.9 * d);
        color += vec3(.65, .36, .14) * exp(-13. * d);
        color += vec3(1., .79, .50) * (1. - smoothstep(.040, .045, d));
        float grain = hash(gl_FragCoord.xy) - .5;
        gl_FragColor = vec4(color + grain * .025, 1.);
      }`,
  }))
  sky.frustumCulled = false
  sky.renderOrder = -10
  scene.add(sky)
  return { sky, uniforms }
}

export function dustOrbit(root, radius) {
  const positions = []
  const colors = []
  const color = new THREE.Color()
  const random = THREE.MathUtils.seededRandom
  random(481)
  for (let i = 0; i < 800; i++) {
    const a = random() * Math.PI * 2
    const r = radius * (1.36 + random() ** 2 * .72)
    positions.push(Math.cos(a) * r, (random() - .5) * .12, Math.sin(a) * r)
    color.setHSL(.09 + random() * .05, .43, .28 + random() * .46)
    colors.push(color.r, color.g, color.b)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  const points = new THREE.Points(geometry, new THREE.PointsMaterial({
    size: .019, vertexColors: true, transparent: true, opacity: .62, depthWrite: false,
  }))
  const orbit = new THREE.Group()
  orbit.rotation.set(.35, 0, .36)
  orbit.add(points)
  root.add(orbit)
  return points
}
