// Original microcopy inspired by chapters VI, VIII–IX, XIV, XXI and XXV.
export const places = [
  { id: 'home', short: '日落', chapter: 'B–612   ·   第六章', title: '再看一次日落' },
  { id: 'lamp', short: '点灯', chapter: '点灯人的星球   ·   第十四章', title: '一分钟的白昼' },
  { id: 'wheat', short: '麦田', chapter: '地球   ·   第二十一章', title: '等到四点钟' },
  { id: 'well', short: '水井', chapter: '撒哈拉   ·   第二十五章', title: '沙漠里的井' },
]
const state = { seen: 0, open: false, lit: false, waiting: false, raised: false, wide: true }

export function describe(stage) {
  let line, action
  if (stage === 0) {
    line = state.open
      ? '临别时，玫瑰想把玻璃罩留在一旁。她还想见见蝴蝶。'
      : state.seen
        ? '今天，你在这颗小星球上看了 ' + state.seen + ' 次日落。'
        : '星球很小。挪几步椅子，黄昏又回来了。'
    action = state.seen ? '再挪几步' : '挪动椅子'
  } else if (stage === 1) {
    line = state.lit ? '点亮一盏灯，像是给天上添了一颗星。' : '这颗星球一分钟转一圈。天一暗，就该点灯了。'
    action = state.lit ? '熄灭路灯' : '点亮路灯'
  } else if (stage === 2) {
    line = state.waiting
      ? '麦穗晃了晃。沿着小径，一串脚印慢慢靠近。'
      : '约好四点见面。三点刚过，狐狸就开始盼着脚步声。'
    action = state.waiting ? '退回树旁' : '坐下等一会儿'
  } else {
    line = state.raised
      ? '水面还在轻轻颤动，里面盛着刚刚升起的太阳。'
      : '走了一整夜，沙丘后面终于露出了井沿。'
    action = state.raised ? '放下水桶' : '转动滑轮'
  }
  return {
    state,
    line,
    action,
    rose: state.open ? '盖好玻璃罩' : '揭开玻璃罩',
    close: stage === 0 && !state.wide,
  }
}
export function resetView() {
  state.wide = true
}
export function perform(stage, which) {
  if (stage === 0) {
    if (which === 'rose') {
      state.open = !state.open
      state.wide = !state.open
    } else {
      state.seen += 1
      state.wide = false
      state.open = false
    }
  } else {
    const key = ['', 'lit', 'waiting', 'raised'][stage]
    state[key] = !state[key]
  }
  score.play(stage)
}

// Short, opt-in glass harmonics. No audio requests or autoplay.
let audio
export const score = {
  async toggle() {
    if (!audio) audio = new AudioContext()
    else if (audio.state === 'running') {
      const previous = audio
      audio = null
      await previous.close()
      return false
    }
    await audio.resume()
    this.play(0)
    return true
  },
  play(stage) {
    if (audio?.state !== 'running') return
    const start = audio.currentTime
    const notes = [
      [293.66, 440, 659.25],
      [659.25, 987.77],
      [220, 329.63, 493.88, 587.33],
      [196, 293.66, 392, 783.99],
    ][stage]
    notes.forEach((frequency, i) => {
      const when = start + i * 0.25
      const tone = audio.createOscillator(),
        gain = audio.createGain()
      tone.frequency.value = frequency
      gain.gain.setValueAtTime(0.0001, when)
      gain.gain.exponentialRampToValueAtTime(0.044, when + 0.032)
      gain.gain.exponentialRampToValueAtTime(0.0001, when + 2.36)
      tone.connect(gain).connect(audio.destination)
      tone.start(when)
      tone.stop(when + 2.4)
    })
  },
}
