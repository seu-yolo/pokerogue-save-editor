# 参与贡献 · Contributing

[中文首页](README.md) · [English guide](README.en.md) · [Issue tracker](https://github.com/seu-yolo/pokerogue-save-editor/issues) · [Roadmap](docs/ROADMAP.md)

欢迎提交翻译、界面建议、复现步骤或代码。报告问题时写明扩展版本、官网版或离线版、游戏版本、Chrome 版本和所处界面。**请勿上传存档、账号、Cookie、备份 JSON 或未经遮挡的截图。**

Translations, UI improvements and reproducible bug reports are welcome. Include the extension build, game and Chrome versions, and the current game screen. **Keep account details, credentials, saves and diagnostic files private.**

## 本地开发 · Local setup

Node.js 20+ 即可运行，无需安装依赖。Use Node.js 20+ with no package installation.

```sh
npm run check
npm test
npm run preview:ui
```

[本地预览](http://127.0.0.1:4178/)只使用合成数据。翻译位于 `sidepanel/messages.js` 与 `sidepanel/i18n.js`。演示布局位于 `scripts/demo/`。可用窄屏和两种语言分别检查长文案。

The [local preview](http://127.0.0.1:4178/) uses synthetic data. Open `/sidepanel/index.html?readonly` or `?connection_error` to exercise recovery UI. Re-run the preview command after editing. Check both languages at 320 px and wider.

## 提交改动 · Pull requests

- 每个 PR 聚焦一项需求，说明复现过程、实际执行的检查和已知限制。Keep the change focused. Describe how to reproduce it, tests run and remaining limits.
- 保留来源、权限、版本、备份和写入保护。Keep origin, permission, version, backup and save protections intact. Never enable writes for a game version by changing only a version number.
- 改动写入路径时，区分模拟、页面适配器、完整扩展和服务器验证。Use disposable offline Guests and isolated Chrome profiles. Separate simulated tests, adapter-only checks, full extension runs and server tests in the report.
- 打包会更新 `dist/` 内的扩展目录。若它已被 Chrome 加载，请另开干净工作树运行以下命令。Build in a separate checkout if Chrome is using your current output folder.

```sh
npm run pack
npm run pack:offline
npm run build:demo
```

详见 [开发说明](docs/DEVELOPMENT.md) 和 [Chrome 测试说明](docs/OFFLINE_TESTING.md)。
