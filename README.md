# FrogSwap V8 · 完整整合测试版

## 安装（一次上传）

1. 解压 `FrogSwap_V8_full.zip`。
2. 电脑打开 https://github.com/evolution262569-hub/FrogSwap/upload/main 。将解压后的所有文件和文件夹（不是外层压缩包或外层文件夹）一次拖进去。保持路径不变，提交更改。原有无关文件保留，不需要删除旧目录；同名文件会更新。
3. GitHub Pages 发布目录如果是根目录，访问 https://evolution262569-hub.github.io/FrogSwap/ 。如果原来配置为 docs，则需相应调整部署目录。`index.html` 现在是正式游戏入口；`ui-test.html` 是相同入口的测试别名。旧 V41 单蛙测试入口为 `v41-demo.html`。
4. 不要将独立体验 HTML 当成模块源码上传，它由同一套模块自动合并，供本地体验。

## 文件用途

- `index.html`、`ui-test.html`：游戏入口和测试入口。
- `main.js`：主程序、状态、关卡和动作适配。
- `gameplay/rules.js`：三关、跳跃、转向、通关判定。
- `ui/interface.js`、`ui/interface.css`：界面、镜头、操作、设置、皮肤循环、胜利弹窗。
- `characters/spritePlayer.js`：真实 V41 动作缓存播放、时间及位移控制。
- `characters/frogModel.js`、`characters/frogSkin.js`、`characters/animations/`、`scene/renderer.js`：原始模型、UV、动作、软件渲染源码（用于 V41 测试和离线生成动画缓存）。
- `game/`、`scene/platforms.js`、`style.css`、`v41-demo.html`：原 V41 单蛙演示保留。
- `assets/skins/`：两组四款 512×512 源贴图与侧面预览图；预览图从实际 V41 模型渲染。
- `assets/frames/`：四款动作缓存图集（每款213帧）。按显示刷新回调、时间戳取帧，不在运行时逐像素计算多个模型。
- `assets/backgrounds/`：远景、树林、荷叶、水面反光四层及清理后的总图、独立可操作荷叶素材。
- `tools/bake.cjs`、`tools/pack_frames.py`：重新生成真实模型缓存。需要 Node.js 和 Python Pillow。默认纹理采样步长4，修改环境变量 `TEXTURE_STEP` 可改变纹理细节，运行 `python tools/pack_frames.py` 后重新上传 frames 和侧面图。原512贴图不变。模型分辨率参数集中在 bake.cjs，修改尺寸时应同步更新 pack_frames.py、spritePlayer.js 和 CSS。
- `tools/build_preview.py`：从正式模块源生成单文件体验版，运行 `python tools/build_preview.py FrogSwap_preview.html`。无需额外构建即可运行正式模块版。
- `rules-test.html`：旧规则测试页；`V41-README.md`：旧演示说明。

## 操作

首次点击选择青蛙，再点击该青蛙跳一格；长按0.5秒或下拉跳两格；左右滑动掉头180度并消耗一次机会。禁止跳到占用荷叶，跳两格必须跨过一只青蛙。三关分别为7/9/11片荷叶、6/8/10只青蛙。设置可选初始转向3/5/7，下一局生效。第一关解锁第二组皮肤，第二关记录第三组解锁资格；第三组素材尚未设计，不能选用。皮肤成组切换。声音后续开发，开关只保存状态。围脖、头冠、独立嘴部模型尚未开发；腮红作为可选UV覆盖纹理，未提供则使用原头部贴图。

## 性能与测试

独立的 2.5D 图层有不同的推进幅度；下半部分是开阔水面，不包含岸边陆地或前景荷叶，游戏荷叶单独叠加。场景美术采用生成图层重组，并非逐像素精确切割原图。游戏以60 FPS为目标，`?fps=1` 查看刷新率采样与超过20ms的帧数。移动端刷新率、GPU、热降频与浏览器均可能影响实测，无法保证绝对稳定60 FPS。
