import './style.css'
import { chapters, PROFILE } from '../content.js'

const get = (selector) => document.querySelector(selector)
const article = get('article')
const pause = get('.motion')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const canvas = get('#sky')
let current = 0
let paused = reduce.matches
let world
const anchor = (url, text) => '<a target="_blank" rel="noreferrer" href="' + url + '">' + text + ' ↗</a>'
const list = (lines) => '<ul>' + lines.map((line) => '<li>' + line + '</li>').join('') + '</ul>'
const navLink = (chapter, text) =>
  '<a href="#' + chapter.id + '" aria-label="' + chapter.name + '">' + text + '</a>'
get('nav').innerHTML = chapters
  .slice(1)
  .map((c) => navLink(c, c.name))
  .join('')
get('.route').innerHTML = chapters.map((c) => navLink(c, '<i></i>')).join('')
get('#resume').href = './' + PROFILE.resumePath

function project(p) {
  return `<section><h3>${p.title}</h3><p>${p.tagline}</p>
    <div class="metrics">${p.metrics.map((m) => `<div><b>${m.value}</b>${m.label}</div>`).join('')}</div>
    <p class="tech">${p.tech.join(' · ')}</p>
    <details><summary>项目细节</summary>${list(p.contributions)}</details>
    <div class="actions">${p.links.map((l) => anchor(l.href, l.label)).join('')}</div></section>`
}

function chapterBody(c) {
  if (c.id === 'work') return c.items.map(project).join('')
  if (c.id === 'contact')
    return `<section><p>欢迎来信聊聊金融法、法律检索和 AI 工具。</p>
    <a class="mail" href="mailto:${PROFILE.email}">${PROFILE.email}</a>
    <div class="actions">${anchor('./' + PROFILE.resumePath, '简历 PDF')}${anchor('https://github.com/xiaobuqiao710-cmd', 'GitHub')}</div>
    <h3>法律</h3>${list(c.skills.legal)}<h3>技术</h3>${list(c.skills.technical)}</section>`
  const body = c.items
    .map(
      (e) => `<section><time>${e.period}</time><h3>${e.org || e.school}</h3>
    <p>${e.role || e.degree}</p>${list(e.highlights || e.notes)}</section>`,
    )
    .join('')
  return c.honors
    ? body +
        '<section><h3>证书与荣誉</h3>' +
        list(c.honors) +
        '<h3>校园经历</h3>' +
        list(c.campus) +
        '</section>'
    : body
}

function display() {
  const wasReading = current !== 0
  current = Math.max(
    0,
    chapters.findIndex((c) => c.id === location.hash.slice(1)),
  )
  const c = chapters[current]
  document.body.classList.toggle('reading', current !== 0)
  get('.hero').inert = !!current
  article.hidden = !current
  if (current) {
    article.setAttribute('aria-label', c.name)
    article.innerHTML = `<div class="article-head"><div class="eyebrow">${c.english}</div>
      <a href="#home" aria-label="回到序章">×</a></div><h2>${c.name}</h2>${chapterBody(c)}`
    article.scrollTop = 0
    article.focus({ preventScroll: true })
  } else if (wasReading) get('.begin').focus({ preventScroll: true })
  for (const a of document.querySelectorAll('nav a,.route a')) {
    if (a.hash === '#' + c.id) a.setAttribute('aria-current', 'page')
    else a.removeAttribute('aria-current')
  }
  document.title = '宋建豪 · ' + (current ? c.name : '星夜观测手记')
  world?.focus(current)
}

function visit(index) {
  const next = (index + chapters.length) % chapters.length
  if (current === next) world?.focus(next)
  else location.hash = chapters[next].id
}

get('.brand').addEventListener('click', () => {
  if (current === 0) world?.focus(0)
})
get('.prev').onclick = () => visit(current - 1)
get('.next').onclick = () => visit(current + 1)
window.addEventListener('hashchange', display)
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return
  if (e.key === 'Escape') visit(0)
  if (e.key === 'ArrowLeft') visit(current - 1)
  if (e.key === 'ArrowRight') visit(current + 1)
})
let wheelTime = 0,
  distance = 0
window.addEventListener(
  'wheel',
  (e) => {
    if (e.ctrlKey || article.contains(e.target) || Math.abs(e.deltaY) < 2) return
    const now = performance.now()
    if (now - wheelTime > 180) distance = 0
    wheelTime = now
    if (!Number.isFinite(distance)) return
    distance += e.deltaY * (e.deltaMode === 1 ? 18 : 1)
    if (Math.abs(distance) > 39) {
      visit(current + Math.sign(distance))
      distance = Infinity
    }
  },
  { passive: true },
)

function setMotion(value) {
  paused = value
  const label = paused ? '播放动态效果' : '暂停动态效果'
  pause.title = label
  pause.setAttribute('aria-label', label)
  pause.classList.toggle('paused', paused)
  document.body.classList.toggle('still', paused)
  world?.refresh()
}
pause.onclick = () => setMotion(!paused)
reduce.addEventListener('change', () => setMotion(reduce.matches))
setMotion(paused)
display()
import('./scene.js')
  .then(({ createScene }) => {
    world = createScene(canvas, visit, () => !paused)
    const night = get('.night')
    night.hidden = false
    night.onclick = () => {
      const on = night.getAttribute('aria-pressed') !== 'true'
      night.setAttribute('aria-pressed', String(on))
      night.title = on ? '切换到黄昏' : '切换到深夜'
      night.setAttribute('aria-label', night.title)
      night.textContent = on ? '☼' : '☾'
      world.setNight(on)
    }
    world.focus(current)
    requestAnimationFrame(() => document.body.classList.add('ready'))
  })
  .catch((error) => {
    console.error(error)
    get('.hint').textContent = '当前设备使用阅读模式'
    document.body.classList.add('reading-only')
    pause.hidden = true
    canvas.hidden = true
  })
