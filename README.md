<div align="center">
  <h1>洛托姆口袋 · Rotom Pocket</h1>
  <p>PokéRogue Save Editor · 在 Chrome 侧栏管理宝可梦肉鸽的对局、收藏与备份</p>
  <p><b><a href="https://seu-yolo.github.io/pokerogue-save-editor/">在线试用</a> · <a href="https://github.com/seu-yolo/pokerogue-save-editor/releases/download/v1.2.0/RogueSave-v1.2.0.zip">官网版下载</a> · <a href="https://github.com/seu-yolo/pokerogue-save-editor/releases/download/v1.2.0/RogueSave-Offline-v1.2.0.zip">离线版下载</a></b></p>
  <p><a href="README.en.md">English</a> · <a href="#安装">安装与升级</a> · <a href="docs/USAGE.md">使用说明</a> · <a href="https://github.com/seu-yolo/pokerogue-save-editor/issues/new/choose">反馈问题</a></p>
  <p><sub>非官方 · v1.2.0 · Chrome 116+ · 游戏 1.12.3.3 / 1.12.0.11 / 1.12.0.10</sub></p>
</div>

**第一次用？** [在模拟存档中试一遍](https://seu-yolo.github.io/pokerogue-save-editor/)。点「+1,000」，预览并保存当前对局，再回到顶部撤销。演示无需安装或登录，不接触真实存档。

> 修改前请分别下载对局和账号两份 `.prsv` 并确认保存。局内撤销要求状态一致。收藏、券和蛋影响所有槽位，不能一键撤销。**官网没有菜单导入入口。** [备份与恢复](docs/USAGE.md#备份与撤销) · [Chrome 实测范围](docs/OFFLINE_TESTING.md#chrome-实测与后续维护)

<a id="安装"></a>

## 下载与安装

官网玩家下载 [RogueSave-v1.2.0.zip](https://github.com/seu-yolo/pokerogue-save-editor/releases/download/v1.2.0/RogueSave-v1.2.0.zip)，解压后安装。安装无需 Node.js。GitHub 自动生成的 `Source code` ZIP 仅供开发使用。

1. 在 Chrome 打开 `chrome://extensions/`，开启右上角的“开发者模式”。
2. 点“加载已解压的扩展程序”，选择直接包含 `manifest.json` 的文件夹。
3. 打开 [游戏官网](https://pokerogue.net/)；若已经打开，刷新一次游戏页面。
4. 点击浏览器工具栏的“洛托姆口袋”图标打开侧栏。找不到图标时，在扩展菜单里将它固定。

本机离线游戏使用 [RogueSave-Offline-v1.2.0.zip](https://github.com/seu-yolo/pokerogue-save-editor/releases/download/v1.2.0/RogueSave-Offline-v1.2.0.zip)，只连接 `http://127.0.0.1:8000`，不包含游戏本体。准备方法见 [离线版说明](docs/OFFLINE_TESTING.md)。

首次打开时侧栏跟随浏览器语言。点顶部「EN」或「中文」可随时切换，已填写的内容和预览会保留。常用伙伴和置顶道具只保存在本机。

### 从旧版升级

1. 等保存结束，核对待确认记录，导出需要保留的备份。
2. 把对应 ZIP 解压到原来加载的文件夹，确认新版 `manifest.json` 在原位置，避免多套一层目录。
3. 在 `chrome://extensions/` 找到「洛托姆口袋」，点该扩展卡片上的**重新加载**。再刷新游戏页，重新打开侧栏。

即使已经显示 `1.2.0`，Chrome 仍可能在运行旧后台。若提示「扩展更新未完成」，请重做第 3 步。请勿卸载扩展或清空数据，以免丢失本机备份和待确认记录。`RogueSave` 是项目早期名称，安装包暂时沿用它。

## 界面一览

<table>
  <tr><th>局内补给</th><th>永久收藏</th><th>扭蛋资源</th></tr>
  <tr>
    <td valign="top"><a href="docs/assets/v1.2.0/run.png"><img src="docs/assets/v1.2.0/run.png" width="260" alt="局内页显示游戏版本、金钱与撤销入口"></a></td>
    <td valign="top"><a href="docs/assets/v1.2.0/collection.png"><img src="docs/assets/v1.2.0/collection.png" width="260" alt="收藏页按常用伙伴筛选火焰鸟"></a></td>
    <td valign="top"><a href="docs/assets/v1.2.0/gacha.png"><img src="docs/assets/v1.2.0/gacha.png" width="260" alt="扭蛋页填写抽奖券的目标总数量"></a></td>
  </tr>
  <tr><td>金钱自己填，队伍一起恢复。</td><td>把喜欢的伙伴加到常用。</td><td>随机孵化，保留惊喜。</td></tr>
</table>

<sub>截图来自 v1.2.0 的 Chrome 扩展界面和离线 Guest，游戏版本为 1.12.3.3。物种名跟随游戏语言。点击图片可以看大图。另见<a href="docs/assets/v1.2.0/backup.png">备份页</a>。</sub>

<details>
<summary>认识宝可梦肉鸽与游戏画面</summary>

[PokéRogue（宝可梦肉鸽）](https://pokerogue.net/) 是由 [Pagefault Games](https://github.com/pagefaultgames) 与社区共同开发的浏览器宝可梦同人游戏。它把回合制对战和 Roguelite 闯关结合起来：挑选初始伙伴，挑战野生宝可梦和训练家，在战后选择奖励，带着队伍探索不同地形。

捕获和孵化会丰富初始宝可梦收藏，让下一局有更多搭配。经典模式适合挑战通关，无尽模式可以继续尝试队伍的极限。玩法详解见 [官方新手指南](https://wiki.pokerogue.net/guides:new_player_guide)，代码与贡献者见 [游戏源码](https://github.com/pagefaultgames/pokerogue) 和 [贡献者名单](https://github.com/pagefaultgames/pokerogue/blob/main/CREDITS.md)。

<p><img src="docs/assets/gameplay-v1.12.0.11.jpg" width="800" alt="PokéRogue 城镇第 1 波：妙蛙种子对战粉蝶虫"></p>
<p><img src="docs/assets/game-starters-v1.12.0.11.jpg" width="800" alt="PokéRogue 初始宝可梦选择界面"></p>

<sub>官方代码的离线演示画面（v1.12.0.11），不含官网账号。游戏与美术属于原项目及相应权利方。</sub>

</details>

> 希望你先享受游戏本身。试试不同队伍，期待下一次遭遇，也给自己留一点挑战。口袋按需、少量使用就好，别让修改替代了探索和成长的乐趣。

## 功能

| 页面 | 可以做什么 |
| --- | --- |
| 局内 | 自定金钱、全队恢复，补充精灵球与受支持的道具；调整亲密度、宝可病毒、进化和 IV；单次等待当地稀有野生遭遇 |
| 收藏 | 翻页浏览、按名称搜索或用 `#146` 精确查找。解锁初始伙伴，定制闪光、形态、性格、蛋招式和特性，下次开局时可用 |
| 扭蛋 | 设置四种抽奖券的目标总数，选择三台官方扭蛋机的来源，添加内容未知的随机传说蛋，仍需完成 100 波孵化时间 |
| 备份 | 导出原生对局／账号 `.prsv`，查看本机修改记录；局内修改支持同状态撤销 |

金钱和券数填的是最终总量，只有改过的券种会提交。道具显示当前层数、游戏中的实际上限和剩余额度，持有道具按所选宝可梦分别计算。完整功能范围见 [使用说明](docs/USAGE.md)。

## 第一次使用

1. 只保留一个游戏标签页。若显示“待开局”，新建或继续对局，等到可以选择招式时点侧栏“↻ 刷新”。
2. 在“备份”分别下载对局和账号 `.prsv`，确认文件已保存。若显示“只读”，请停在这一步。
3. 选择要修改的内容。例如把金钱填成 `300000`，或点“一键全恢复”；此时还没有保存。
4. 点“预览”，核对后再点“保存当前对局”。预览和保存期间先别继续战斗。

收藏和券数同样先预览再确认。添加道具时，选好数量和持有者，点“加入本次修改”，最后一起预览并保存。[道具操作示例](docs/assets/usage-run-items-v1.0.0.jpg)

切换账号或存档后，点口袋顶部「↻ 刷新」重新连接，核对当前数值再操作。更新扩展代码则需要在扩展管理页「重新加载」。

## 常见问题

<details>
<summary>连不上，或预览后状态变了</summary>

回到选择招式界面，点口袋顶部“↻ 刷新”，重新预览。如果提示实时会话与缓存不一致，按提示重新载入游戏后再核对。

</details>

<details>
<summary>保存显示“结果待确认”</summary>

先暂停修改，点「导出对应 JSON」留存记录。收藏、券或蛋的保存结果不明时，关闭原游戏标签页，在新标签页进入同一账号和对局，再点口袋「刷新」并核对实际数值。不要重复保存或卸载扩展来解锁。[详细处理方法](docs/USAGE.md#保存失败或结果待确认)

</details>

<details>
<summary>备份和撤销有什么区别？</summary>

保存后留在同一状态，在“局内”顶部点“撤销上次局内修改”。收藏、券和蛋暂不支持一键撤销。兼容离线版可在“管理数据”中导入原生备份，官网正式版目前没有这个导入入口。修改后再导出的文件不能代替修改前的备份。[备份与撤销说明](docs/USAGE.md#备份与撤销)

</details>

<details>
<summary>游戏更新后不能修改</summary>

扩展需要核对新版的数据结构和保存接口；未适配版本可查看和导出备份，等待适配后再修改。

</details>

## 开发与反馈

欢迎提交 [Issue](https://github.com/seu-yolo/pokerogue-save-editor/issues)，写清 Chrome／扩展／游戏版本、操作步骤、预期结果和错误提示。截图记得遮住账号信息，不要公开上传真实存档、账号导出、凭据或含个人数据的诊断记录。

从源码打包需要 Git 和 Node.js 20+，不需要 `npm install`：

```bash
git clone https://github.com/seu-yolo/pokerogue-save-editor.git
cd pokerogue-save-editor
npm run pack
```

生成的扩展文件夹是 `dist/RogueSave/`。离线版使用 `npm run pack:offline`。参与贡献请看 [贡献指南](CONTRIBUTING.md) 和 [开发说明](docs/DEVELOPMENT.md) 和 [架构说明](docs/ARCHITECTURE.md)；版本变化见 [CHANGELOG](CHANGELOG.md)，其他资料见 [文档导航](docs/README.md)。

## 声明与致谢

这是非官方工具，与 Pagefault Games、PokéRogue 团队、Nintendo、Game Freak 或 The Pokémon Company 没有隶属或合作关系。请只操作你有权控制的数据，修改前留存备份。修改有存档及账号风险，恢复范围见 [使用说明](docs/USAGE.md#备份与撤销)。

修改记录保存在本机。扩展不读取 Cookie、密码或浏览历史，也不把存档上传到第三方服务器；账号通过游戏自身接口保存。保存异常时，请按提示重新载入游戏核对结果。

自有代码与文档采用 [MIT](LICENSE)。第三方图片、字体和游戏截图保留各自许可及权利限制，见 [素材说明](docs/ASSETS.md) 和 [THIRD_PARTY_NOTICES](THIRD_PARTY_NOTICES.md)。感谢 PokéRogue 与社区的作品，以及 [Fusion Pixel Font](https://github.com/TakWolf/fusion-pixel-font) 的中文像素字体。
