# Frog Swap | 青蛙换位

A lightweight, open-source browser puzzle based on the classic frog-swapping game. No installation, account, server, external library or network request is required.

一款轻量级开源网页益智游戏。通过点击青蛙，将左右两组三只青蛙互换位置。适合手机和电脑，不依赖第三方库，不需要账号或服务器。

## Play / 开始游戏

Download or clone this repository and open `index.html` in a browser. After the repository owner enables GitHub Pages, the game can also be played online. See [deployment instructions](docs/DEPLOY.md).

下载或克隆仓库，用浏览器打开 `index.html` 即可试玩。也可按[部署说明](docs/DEPLOY.md)启用 GitHub Pages。

## Rules / 规则

- Seven lily pads, three right-facing green frogs, three left-facing orange frogs and one central empty pad.
- Click a frog to move forward one pad if empty, or jump over exactly one frog into an empty pad two spaces ahead. No backward moves.
- Win when the two groups exchange positions. The shortest solution takes 15 moves.
- 七片荷叶，左边三只绿蛙向右，右边三只橙蛙向左，中间一个空位。
- 只能向前跳到相邻空位，或跨过一只青蛙跳入两格外的空位；不能后退。
- 两组青蛙互换位置即胜利，最少需要15步。

## Features / 功能

- Responsive layout; keyboard-operable buttons and status announcements.
- Move counter, undo, restart, win and dead-end detection.
- Original inline SVG frog illustrations; no external assets.
- 响应式界面、键盘操作、步数统计、撤销、重开、通关和死局提示。

## Development / 开发

No build step or package installation is required. Node.js 22 is recommended for automated tests:

```sh
npm test
```

- `index.html`: entry page / 入口
- `src/`: game rules, interface and styles / 游戏逻辑、交互和样式
- `tests/`: automated game-rule tests / 自动测试
- `docs/`: requirements and deployment / 需求与部署说明

## Contributing / 参与贡献

Bug reports, accessibility improvements and translations are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) and [project requirements](docs/REQUIREMENTS.md). Please do not submit invented usage statistics or personal information.

## License / 许可证

[MIT](LICENSE).
