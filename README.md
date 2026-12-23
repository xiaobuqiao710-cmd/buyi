# 宋建豪 · 从 B-612 出发

这是一个可以同时浏览个人资料和游历四处场景的 Three.js 网站。故事取材于圣埃克苏佩里的[《小王子》法文原著](https://www.gutenberg.net.au/ebooks03/0300771h.html)。场景由代码建模，交互文案为中文改写。

| 原著章节 | 旅程 | 可以做的事 |
| --- | --- | --- |
| VI、VIII–IX | B-612 | 挪动椅子重看日落，揭开玫瑰的玻璃罩 |
| XIV | 点灯人的星球 | 在一分钟的昼夜中点灯和熄灯 |
| XXI | 苹果树与麦田 | 坐下来等待，观察脚印靠近 |
| XXV | 沙漠水井 | 转动滑轮提起水桶，看到日光落进水里 |

拖动环顾，滚轮、左右方向键和手机上下滑动均可切换场景。右上角可切换沉浸模式、动作音效和暂停。Esc 返回阅读前的场景或退出沉浸模式。

[AI 项目](https://xiaobuqiao710-cmd.github.io/buyi/#work) 收录多智能体协作手记、法律复核 Skill、ResumeSelf 求职工作台和 Superagent 手记。可以直接阅读手记，或用示例数据体验 ResumeSelf 的行动中心。

履历保留 `#work`、`#experience`、`#education`、`#contact` 四个入口。履历数据在 `planet/src/content.js`，交互和场景在 `planet/src/observatory/`。

在 `planet/` 下依次运行 `npm ci`、`npm run build`、`npm run preview` 预览生产构建。GitHub Pages 的自动部署分支是 `main`。观星台版保留在 `redesign/starlit-observatory` 的 `b314418`，可运行 `git switch redesign/starlit-observatory` 查看。

MIT，见 [LICENSE](./LICENSE)。
