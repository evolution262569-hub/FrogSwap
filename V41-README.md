# 像素青蛙 V41 — 模块拆分版

## 如何安装到 GitHub

1. 先备份现有的 `index.html`（可在 GitHub 历史记录中保留旧版）。
2. 解压 ZIP。将压缩包内的文件及子目录放到原 `index.html` 所在目录（通常为仓库根目录），不要额外套一层文件夹。
3. 用新版 `index.html` 替换原入口；原目录中其他不相关的文件先保留。同名文件请先备份。
4. 提交到 GitHub，打开原 GitHub Pages 地址测试。如果 Pages 使用 `docs/` 发布目录，则放到 `docs/` 下而非仓库根目录。
5. 无需 npm、构建工具、外部库或额外修改脚本路径。

## 文件清单（相对入口目录）

| 路径 | 用途 |
|---|---|
| `index.html` | 页面入口，按钮、画布、脚本加载顺序 |
| `style.css` | 页面颜色、按钮、布局、手机操作样式 |
| `characters/frog.js` | 青蛙共享状态、颜色常量、数学工具 |
| `characters/frogModel.js` | 身体、头部、眼睛、四肢、脚掌、关节几何与姿态 |
| `characters/frogSkin.js` | 512×512 皮肤图集、UV 采样、上传、恢复及下载 |
| `characters/animations/frogJump.js` | 单格、双格跳跃，关节关键帧、位移及落地 |
| `characters/animations/frogTurn.js` | 180° 转身动作、时间及按钮 |
| `characters/animations/frogCharge.js` | 蓄力姿态、压低身体、蓄力状态 |
| `characters/animations/frogShake.js` | 无法跳跃时的晃动及恢复 |
| `game/discs.js` | 三圆盘坐标、可跳判断、朝向与当前圆盘提示 |
| `game/input.js` | 点击、长按、下拉、左右滑动及手势取消 |
| `game/main.js` | 初始化和动画循环，协调各模块 |
| `scene/platforms.js` | 画布、背景、圆盘模型及场景参数 |
| `scene/renderer.js` | 软件三维渲染、关节表面平滑、光照、遮挡、阴影及圆盘缓存 |
| `assets/skins/frog_skin_base_512.png` | 基础皮肤 PNG，可作为绘制新皮肤的模板；运行时仍由代码生成，不依赖此文件 |
| `README.md` | 本说明 |

## 后续开发时修改哪里

- 外观及关节：`frogModel.js`；头部曲面和腿部平滑渲染另涉及 `scene/renderer.js`。
- 皮肤：`frogSkin.js`，或以基础 PNG 为模板制作自己的皮肤。
- 动作：`characters/animations/` 对应文件。
- 触控：`game/input.js`。
- 荷叶、背景：`scene/platforms.js` 与 `scene/renderer.js`；圆盘位置在 `game/discs.js`。
- 游戏规则：`game/discs.js`，以及新增的关卡模块。

## 版本边界与测试

本次仅拆分用户提供的 V41，保留单只青蛙、三个圆盘、原始模型参数、动画关键帧及控制方式。未增加三关、多只青蛙、荷叶美术或景深场景。采用原有共享全局状态，脚本加载顺序不可随意调整；多青蛙还需要后续将状态和渲染重构为实例化形式。

所有 JS 文件通过 Node 语法检查；Chromium 中将各脚本按入口顺序内联后，验证初始渲染、单格及双格跳跃、受阻晃动、180° 转身、点击/长按/下拉/横滑、基础皮肤下载/上传/恢复，无未捕获 JS 异常。因测试环境禁止直接导航本地文件和本地 HTTP，未直接测试分文件 URL 加载；已核对入口引用路径均存在。未测试用户的实际 GitHub Pages 部署或手机性能，也未与原版逐像素比对。
