import './style.css'
import { places, describe, perform, resetView, score } from './story.js'
import { chapters, PROFILE } from '../content.js'

const get = (selector) => document.querySelector(selector)
const article = get('article')
const pause = get('.motion')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const canvas = get('#sky')
let current = 0,
  stage = 0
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
get('.route').innerHTML = places.map((p) => navLink(p, p.short)).join('')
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
    return `<section><p>北京大学 2027 届法律硕士（金融法方向）</p><p>我在律所做过证券检索和 IPO 尽调，现在把核对法条、审查引注的过程写进 AI 工作流。</p>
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
  const oldStage = stage
  const destination = places.findIndex((p) => p.id === location.hash.slice(1))
  if (destination >= 0) stage = destination
  const c = chapters[current]
  document.body.classList.toggle('reading', current !== 0)
  if (current) setImmersive(false)
  get('.hero').inert = !!current
  article.hidden = !current
  if (current) {
    article.setAttribute('aria-label', c.name)
    article.innerHTML = `<div class="article-head"><div class="eyebrow">${c.english}</div>
      <a href="#${places[stage].id}" aria-label="回到旅程">×</a></div><h2>${c.name}</h2>${chapterBody(c)}`
    article.scrollTop = 0
    article.focus({ preventScroll: true })
  } else if (wasReading) get('.begin').focus({ preventScroll: true })
  for (const a of document.querySelectorAll('nav a,.route a')) {
    if (a.hash === '#' + (a.closest('nav') ? c.id : places[stage].id)) a.setAttribute('aria-current', 'page')
    else a.removeAttribute('aria-current')
  }
  document.title = '宋建豪 · ' + (current ? c.name : places[stage].title)
  updateStory(oldStage !== stage)
  if (oldStage !== stage && !paused)
    get('.hero').animate(
      [
        { opacity: 0.1, translate: '0 9px' },
        { opacity: 1, translate: '0 0' },
      ],
      { duration: 690, easing: 'ease-out' },
    )
}
function updateStory(reset = false) {
  const place = places[stage]
  const story = describe(stage)
  get('.eyebrow span').textContent = stage === 0 && story.state.open ? 'B–612   ·   第九章' : place.chapter
  get('h1').textContent = stage === 0 && story.state.open ? '玫瑰的告别' : place.title
  get('.story').textContent = story.line
  get('.begin').textContent = story.action
  get('.rose').hidden = stage !== 0
  get('.rose').textContent = story.rose
  get('.reset').hidden = !story.close
  world?.focus(stage, story.state, reset)
}
const clearView = get('.immersive')
function setImmersive(on) {
  document.body.classList.toggle('immersed', on)
  clearView.setAttribute('aria-pressed', String(on))
  clearView.title = on ? '显示文字' : '隐藏文字，环顾四周'
  clearView.setAttribute('aria-label', clearView.title)
}
clearView.onclick = () => setImmersive(!document.body.classList.contains('immersed'))
function act(which) {
  if (current) return
  perform(stage, which)
  updateStory(true)
}
get('.begin').onclick = () => act('primary')
get('.rose').onclick = () => act('rose')
get('.reset').onclick = () => {
  resetView()
  updateStory(true)
}
function go(index) {
  const target = places[(index + places.length) % places.length]
  if (!current && target.id === places[stage].id) updateStory(true)
  else location.hash = target.id
}
get('.brand').onclick = () => {
  resetView()
  go(0)
}
get('.prev').onclick = () => go(stage - 1)
get('.next').onclick = () => go(stage + 1)
window.addEventListener('hashchange', display)
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return
  if (e.key === 'Escape') {
    if (document.body.classList.contains('immersed')) setImmersive(false)
    else if (current) go(stage)
    else {
      resetView()
      updateStory(true)
    }
  }
  if (e.key === 'ArrowLeft') go(stage - 1)
  if (e.key === 'ArrowRight') go(stage + 1)
})
let wheelTime = 0,
  distance = 0
window.addEventListener(
  'wheel',
  (e) => {
    if (current || e.ctrlKey || article.contains(e.target) || Math.abs(e.deltaY) < 2) return
    const now = performance.now()
    if (now - wheelTime > 180) distance = 0
    wheelTime = now
    if (!Number.isFinite(distance)) return
    distance += e.deltaY * (e.deltaMode === 1 ? 18 : 1)
    if (Math.abs(distance) > 39) {
      go(stage + Math.sign(distance))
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
get('.sound').onclick = async (e) => {
  const button = e.currentTarget
  const enabled = await score.toggle()
  button.setAttribute('aria-pressed', String(enabled))
  button.title = enabled ? '暂停《D 大调卡农》' : '播放《D 大调卡农》'
  button.setAttribute('aria-label', button.title)
}
import('./scene.js')
  .then(({ createScene }) => {
    world = createScene(canvas, act, go, () => !paused)
    updateStory(true)
    requestAnimationFrame(() => document.body.classList.add('ready'))
  })
  .catch((error) => {
    console.error(error)
    document.body.classList.add('reading-only')
    get('.hint').textContent = '当前设备使用阅读模式'
    pause.hidden = true
    clearView.hidden = true
    canvas.hidden = true
  })
