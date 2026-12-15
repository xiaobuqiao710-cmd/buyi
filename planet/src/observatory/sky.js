import * as T from 'three'
import { random, tau } from './atelier.js'

// Paint a long, seamless sky once. Camera heading reveals different parts of it.
export function heavens(scene) {
  const canvas = document.createElement('canvas')
  const w = (canvas.width = 4096),
    h = (canvas.height = 1536)
  const pen = canvas.getContext('2d')
  const base = pen.createLinearGradient(0, 0, 0, h)
  ;['#040a19', '#0b1b34', '#224261', '#875966', '#f3ae74'].forEach((c, i) => base.addColorStop(i / 4, c))
  pen.fillStyle = base
  pen.fillRect(0, 0, w, h)
  function mist(x, y, r, color, strength, stretch = 1) {
    pen.save()
    pen.translate(x, y)
    pen.scale(1, stretch)
    const grad = pen.createRadialGradient(0, 0, 0, 0, 0, r)
    grad.addColorStop(0, color)
    grad.addColorStop(1, 'transparent')
    pen.globalAlpha = strength
    pen.fillStyle = grad
    pen.fillRect(-r, -r, 2 * r, 2 * r)
    pen.restore()
  }
  pen.globalCompositeOperation = 'lighter'
  const belt = (x) => 660 + 330 * Math.cos((x / w) * tau * 2 + 0.23)
  for (let i = 0; i < 2500; i++) {
    const x = random() * w
    const y = belt(x) + (random() + random() - 1) * 310
    const r = 8 + random() ** 3 * 165
    mist(x, y, r, '#6489b4', 0.052, 0.54)
    if (x < r || x > w - r) mist(x + (x < r ? w : -w), y, r, '#6489b4', 0.052, 0.54)
  }
  for (let i = 0; i < 12300; i++) {
    const x = random() * w
    const y = i < 6000 ? random() * h : belt(x) + (random() + random() - 1) * 400
    const r = 0.25 + random() ** 6 * 1.4
    pen.globalAlpha = 0.2 + random() * 0.7
    pen.fillStyle = i % 3 ? '#ffedd0' : '#adceff'
    pen.beginPath()
    pen.arc(x, y, r, 0, tau)
    pen.fill()
    if (i % 75 === 0) {
      mist(x, y, 20, '#ffd996', 0.4)
      pen.fillStyle = '#fff1c5'
      pen.beginPath()
      for (let k = 0; k < 8; k++) {
        const size = k % 2 ? 1.4 : 4 + random() * 5
        pen.lineTo(x + Math.cos((k * tau) / 8) * size, y + Math.sin((k * tau) / 8) * size)
      }
      pen.fill()
    }
  }
  // A fine pen line between the brightest stars of each constellation.
  for (const path of [
    [
      [1240, 408],
      [1324, 383],
      [1390, 415],
      [1452, 352],
      [1495, 376],
    ],
    [
      [1880, 293],
      [1914, 251],
      [1960, 242],
      [1991, 191],
      [2070, 214],
      [2046, 274],
      [1960, 242],
    ],
    [
      [2510, 541],
      [2602, 480],
      [2657, 536],
      [2712, 504],
      [2740, 568],
    ],
  ]) {
    pen.strokeStyle = '#ffdf9c'
    pen.lineWidth = 1
    pen.globalAlpha = 0.23
    pen.beginPath()
    for (const [x, y] of path) pen.lineTo(x, y)
    pen.stroke()
    for (const [x, y] of path) {
      mist(x, y, 15, '#ffcc80', 0.45)
      pen.globalAlpha = 0.84
      pen.beginPath()
      pen.arc(x, y, 2.25, 0, tau)
      pen.fill()
    }
  }
  const sky = new T.CanvasTexture(canvas)
  sky.wrapS = T.RepeatWrapping
  sky.colorSpace = T.SRGBColorSpace
  scene.background = sky
  return (angle, aspect, compact) => {
    sky.repeat.y = compact ? 0.85 : 0.76
    sky.repeat.x = Math.min(0.86, (sky.repeat.y * aspect * h) / w)
    sky.offset.set(0.46 - sky.repeat.x / 2 - angle / tau, compact ? 0.03 : 0.095)
  }
}
