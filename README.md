# 宋建豪 · 个人主页

## 星夜观测手记

这一版以花坡上的观星台为起点。拖动可环顾场景，滚动或按左右键切换章节，Esc 返回序章。手机上也可以在场景里上下滑动。阅读区单独滚动。

| 场景物件 | 打开内容 |
| --- | --- |
| 观星台 | AI 项目 `#work` |
| 望远镜 | 法律实践 `#experience` |
| 书堆与提灯 | 教育与荣誉 `#education` |
| 热气球 | 联系方式 `#contact` |
| 玻璃罩玫瑰 | 切换黄昏和深夜 |

场景、镜头和页面在 `planet/src/observatory/`，履历数据在 `planet/src/content.js`。导航独立于 WebGL，浏览器无法绘图时仍可阅读。暂停按钮和系统的减少动态效果设置都可以停止连续渲染。

在 `planet/` 目录执行 `npm ci`、`npm run build`、`npm run preview` 可在本机预览。GitHub Pages 工作流从 `main` 构建 `planet/dist`。

六主题版保存在提交 `bff4fcf`，可用 `git switch -c review/six-worlds bff4fcf` 单独查看。原纸本档案版位于仓库根目录的 `src/`。

## 许可

MIT，见 [LICENSE](./LICENSE)。
