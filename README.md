# 宋建豪 · 个人主页

法律 × AI 的个人主页。线上：**https://xiaobuqiao710-cmd.github.io/buyi/**

> 这个仓库现在有两个版本的源码：**`planet/` 是当前线上版**（3D 星球，六种主题）；
> 根目录的 `src/` 是上一版「纸本档案」（React 版），保留下来可回滚，**不再参与构建**。

---

## 当前线上版：一颗可以拖着看的小星球

把作品集做成一颗星球：地面是程序化生成的（`IcosahedronGeometry(2.4, 5)`，约 2 万个三角面，叠加噪声位移与顶点色），
天上 1500 颗星、一层渐变天空、一圈大气边缘光。星球上散着四个地点，正好对应四站内容：

| 地点 | 对应内容 | 为什么是它 |
|---|---|---|
| 五间亮着窗的小屋 | AI 项目（5 个） | 每个项目一间屋子，五个都还亮着灯 |
| 两座灯塔 | 实习经历（2 段） | 一次非诉的 IPO 尽调，一次证券监管下的争议 |
| 一棵树和一块石碑 | 教育荣誉 | 树根底下压着一块写字的石碑 |
| 一只邮筒 | 联系方式 | 想聊，写信比投简历快 |

另有一只狐狸、一朵玫瑰、一架绕圈的飞机，和「看一次日落」按钮——按一次，太阳往下走一点，计数到 44 为止。

### B–612 黄昏版

新版聚焦小王子星球。生产构建入口是 `planet/index.html`，支持四站深链、键盘跳转和降级阅读。日落控制会同时改变太阳位置、地表灯光和大气层。

本地验收：在 `planet/` 执行 `npm ci && npm run build && npm run preview`。在页面上可以拖动星球、切换日落、通过底部导航打开履历。GitHub Pages 的自动部署仍由 `main` 触发。

### 旧版六世界档案

同一份履历可以住在不同的世界里。入口在首页左下角的「换一个世界 →」，
旧版画廊源码仍在 `planet/themes.html`。以下链接对应六世界版。

| 主题 | 链接 | 世界形态 | 长什么样 |
|---|---|---|---|
| 小王子 `prince` | `?theme=prince` | **球**（半径 2.4 的星球） | 沙地、玫瑰、狐狸、五间亮窗小屋（默认） |
| 永冬之境 `frost` | `?theme=frost` | 雪原（地平线） | 冰塔、冰拱门，冷蓝的天，雪一直铺到远处 |
| 魔法学院 `arcane` | `?theme=arcane` | 三层同心石台地 | 石塔、大礼堂、浮空蜡烛 |
| 沙海双月 `dune` | `?theme=dune` | 沙海（地平线） | 橙红沙丘、风蚀石拱、两颗月亮 |
| 巨树之下 `verdant` | `?theme=verdant` | 浮空草岛 + 倒锥岩体 | 巨树与蘑菇屋、萤火虫 |
| 夜航站 `neon` | `?theme=neon` | 悬浮金属平台 | 青色灯环、两条跑道、琥珀灯窗 |

**只有小王子那颗是球**，其余五套各有自己的「地」——它们不是换配色，是换了一整套地形与法线规则：
`world.kind` 取 `planet / plain / dune / terrace / island / platform`，
引擎据此决定是造球体还是造一张带淡出边缘的地形网格，`place` 里的经纬度在平地上会被映射成「极坐标半径 + 方位角」。

主题只决定**世界形态、天空配色、星场、地形四色与起伏、大气、灯光、地标和活动的东西**；
四站内容、相机、面板、标签、键盘、深链全部由同一套引擎处理，所以换主题不改交互。

```js
// src/themes/<id>.js —— 一个主题就是一个对象
export default {
  id, name, nameEn, homage, blurb, swatch: [4 色],
  sky: { top, mid, bottom },
  stars: { count, size, hue, hueRange, sat, opacity },
  terrain: { base, patch, high, low, amp, rough },
  atmosphere: '#a9d4ee',
  lights: { sun, duskSun, fillSky, fillGround, rim, front, sunIntensity, fillIntensity, rimIntensity, ambient, ambientColor },
  world: { kind: 'plain', radius: 26, spread: 5.4, scale: 1.25, camera: { dist, focusDist, phi, lookY } },
  build({ root, place, camDir, put }) { /* 摆地标，return { anchors, update } */ },
}
```

加一个世界只要三步：复制一个现有主题改 `world` / 配色 / `build()` → 在 `src/themes/index.js` 的 `THEMES` 里注册 → 画廊页会自动多一张卡。

**版权口径**：所有场景由代码生成，不使用任何原作模型、贴图、角色形象、商标或字体；
主题名与英文名全部自撰，只做配色、剪影与氛围的「致敬」。仓库里没有一件外部素材。

**当成模板复用**：这套结构已封装成 DSH 技能 `world-themes-3d`（`~/.dsh/skills/world-themes-3d/`），
里面带一份 `starter/` 完整工程（本篇源码的精简副本）、主题契约、加主题五步与五个真实踩坑。
想让别人照抄成自己的站点，直接拷 `starter/` 改 `src/content.js` 即可。

### 交互

- **指哪去哪**：拖拽旋转、滚轮缩放；点星球上的景物（或它的标签）就进那一站，再点一次收起来。
- **「带我逛一圈」**：四站自动巡览，每站 5.6 秒配一句话；鼠标一碰或按 Esc 立刻让位给手动。
- **键盘全通**：`1–4` 直达、`←/→` 相邻一站、`T` 巡览、`Esc` 回星球、`Tab` 在面板内循环。
  打开面板时焦点落在关闭键上，关掉之后焦点回到触发它的那个按钮。
- **URL 可分享**：`#work` / `#experience` / `#education` / `#contact`，深链直接落到那一站，浏览器前进后退也跟着走。
- **手机**：上下滑一格 = 下一站/上一站；窄屏换一套机位，星球当"地平线"用。
- **降级**：系统开了「减少动态效果」就不推镜头（只切内容）；`<noscript>` 有静态兜底。

### 技术选型与取舍

**运行时只依赖 `three`**，没有 React、没有动画库、没有组件库，所有动效都是每帧对 `rig` 做阻尼插值。

- **为什么不用滚动叙事**：这是个给人看履历的页面，不是演示片。镜头只在被要求时才动。
- **为什么拆成六个文件**：第一版把相机、面板 DOM、标签投影、键盘、深链全塞在 `main.js`（509 行），
  改一处要读全篇。现在按职责分开，`main.js` 只剩 261 行编排：

| 文件 | 行数 | 职责 |
|---|---|---|
| `src/world.js` | 843 | 星球、星空、角色、地标 —— 场景的真相都在这里 |
| `src/content.js` | 245 | 唯一内容真源（项目数字、经历、四个地点的经纬度） |
| `src/main.js` | 261 | 编排：渲染器、指针、拾取、循环、启动 |
| `src/nav.js` | 209 | 站点切换的唯一入口 + 巡览 + 键盘 + 历史 + 手势 |
| `src/panel.js` | 143 | 面板 HTML、开关、焦点圈定 |
| `src/markers.js` | 89 | 标签投影、贴边与遮挡隐藏 |
| `src/camera.js` | 77 | 机位与阻尼（`focusOn/release/advance/place/snap`）|
| `src/state.js` | 23 | 调试开关、`prefers-reduced-motion`、少量共享状态 |

- **一处几何上的坑**：球面上让物体"立起来"，不能只按法线摆——低纬度处法线近乎水平，
  灯塔会读成一根横杆。`placeOn(obj, lat, lon, r, 'upright')` 的做法是把世界上方投影到切平面当 up，
  相当于给每个物体一片重力对齐的斜坡。

### 体积

`npm run build` 产物：JS **507 kB（gzip 135 kB）** + CSS **12.6 kB（gzip 3.6 kB）**。
其中绝大部分是 three 本身；Vite 会对 >500 kB 的 chunk 告警一次，属于预期。

### 部署

GitHub Pages 走 Actions（`.github/workflows/deploy.yml`）：`cd planet && npm ci && npm run build`，
产物目录 `planet/dist`。本地是 `cd planet && npm install && npm run dev`。

### 还没做的

- 44/44 满档日落态只在 11/44 中途截过图，没做完整验收；
- 「减少动态效果」只在代码里分支，没做真机回归；
- CI 里没有截图 QA（本地是 `planet/scripts/qa-shot.mjs`，直连 Chrome DevTools 协议截稳定帧）。

---

## 上一版：纸本档案（React，保留可回滚）

根目录的 `src/`、`scripts/`、`vite.config.ts` 是上一版源码：React 18 + Vite 5 + TypeScript，运行时零依赖，
设计语言是「纸本档案」——夜蓝底、纸面卡片、宋体标题，液态玻璃只用在控件层。

那一版的验收方式值得一提：不用"看起来还行"，而是用真实 Chrome 读计算样式，逐项检查
15 处文本对比度（WCAG AA）、26 个键盘可达元素的焦点环、以及中文排版的字/行比例；
另外还自查了 `npm audit` 的 2 条 esbuild 告警——影响面是 dev server，静态 `dist/` 里 esbuild 与 vite 出现次数均为 0。

**回滚**：把 `.github/workflows/deploy.yml` 的 Build 步骤换回 `npm ci && npm run build`、
`upload-pages-artifact` 的 `path` 改回 `dist` 即可。

---

## 许可

MIT，见 [LICENSE](./LICENSE)。
