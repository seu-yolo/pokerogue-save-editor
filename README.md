# 洛托姆口袋 · Rotom Pocket

在 Chrome 侧栏里改 [宝可梦肉鸽（PokéRogue）](https://pokerogue.net/) 的存档。打到一半，可以给全队回血、补几个精灵球。想下次带火焰鸟开局？在「收藏」里搜 `#146` 就能找到它。

**[下载官网版 v1.2.0](https://github.com/seu-yolo/pokerogue-save-editor/releases/download/v1.2.0/RogueSave-v1.2.0.zip)** · [安装步骤](#安装) · [English](README.en.md)

[▶ 看一分钟实录](https://seu-yolo.github.io/pokerogue-save-editor/?lang=zh) · [下载 MP4](https://seu-yolo.github.io/pokerogue-save-editor/rotom-pocket.mp4) · [试用侧栏](https://seu-yolo.github.io/pokerogue-save-editor/sidepanel/index.html)

[![视频预览，左边是 PokéRogue 对局，右边在洛托姆口袋里选择一键全恢复](docs/assets/rotom-preview.jpg)](https://seu-yolo.github.io/pokerogue-save-editor/?lang=zh)

视频用离线 Guest 录制。前半段看加钱、回血和撤销。想看火焰鸟，从 00:26 开始，最后能看到它在新一局使出气旋攻击。

## 安装

1. 解压下载的 ZIP。打开 `chrome://extensions/`，开启右上角的「开发者模式」。
2. 点「加载已解压的扩展程序」，选中能直接看到 `manifest.json` 的文件夹。
3. 打开或刷新[游戏](https://pokerogue.net/)，只留一个游戏标签页。点 Chrome 工具栏的拼图图标，选「洛托姆口袋」。
4. 新建或继续一局，等到能选招式时，点侧栏顶部的「刷新」。核对存档位和波数。

需要 Chrome 116 或更高版本。支持修改游戏 `1.12.3.3`、`1.12.0.11` 和 `1.12.0.10`，其他版本只读。[查看 Chrome 实测范围](docs/OFFLINE_TESTING.md#chrome-实测与后续维护)

<details>
<summary>我在本机玩离线版，应该下哪个包？</summary>

下载 [RogueSave-Offline-v1.2.0.zip](https://github.com/seu-yolo/pokerogue-save-editor/releases/download/v1.2.0/RogueSave-Offline-v1.2.0.zip)，按上面的步骤安装。它只连接 `http://127.0.0.1:8000`，游戏需要[另行准备](docs/OFFLINE_TESTING.md)。

</details>

<details>
<summary>已经装过了，怎么保留记录升级？</summary>

等保存结束，核对待确认的记录，导出需要保留的备份。把对应 ZIP 解压到**原来加载的文件夹**，保持 `manifest.json` 的位置不变。在 `chrome://extensions/` 给洛托姆口袋点「重新加载」，再刷新游戏、重开侧栏。请勿卸载或清空扩展数据，以免丢失记录。

</details>

## 第一次改存档

**先去「备份」，分别下载对局和账号两份 `.prsv`，确认都已保存。** 官网目前没有导入菜单，备份文件可以在兼容的离线版中[导入恢复](docs/USAGE.md#备份与撤销)。

- **给队伍回血**　在「局内」点「一键全恢复」→「预览」→「保存当前对局」。先别继续战斗。只要对局状态没变，就能在顶部撤销。
- **给下次开局加个伙伴**　在「收藏」搜名字或编号，选好伙伴，点「查看解锁内容」再保存。当前队伍不会变。
- **补抽奖券**　在「扭蛋」填最终数量。比如手里有 12 张普通券，想再加 5 张，就填 `17`。

**收藏、券和蛋会影响所有存档位，不能一键撤销。** 看到「结果待确认」时别再点保存，先[核对实际进度](docs/USAGE.md#保存失败或结果待确认)。

[完整用法](docs/USAGE.md) · [局内截图](docs/assets/v1.2.0/run.png) · [收藏截图](docs/assets/v1.2.0/collection.png) · [更新记录](CHANGELOG.md)

## 反馈与贡献

[报告问题](https://github.com/seu-yolo/pokerogue-save-editor/issues/new/choose)时，请写明游戏、扩展和 Chrome 版本，以及卡在哪一步。截图记得遮住账号信息，别上传存档、凭据或诊断 JSON。[参与开发和翻译](CONTRIBUTING.md)

洛托姆口袋是非官方工具。请只修改自己的存档，修改有进度丢失和账号风险。修改记录留在本机，账号保存走游戏自己的服务。我们没有在官网正式账号上测试写入。

自有代码和文档采用 [MIT 许可](LICENSE)。[图片、字体及第三方许可](THIRD_PARTY_NOTICES.md)
