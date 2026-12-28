import { cp, mkdir, readFile, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { EDITOR_VERSION } from "../src/shared/core.js";

const root = fileURLToPath(new URL("../", import.meta.url));
export const out = path.join(root, "dist", "demo");
const copy = (source, dest = source) => cp(path.join(root, source), path.join(out, dest), { recursive: true });

export async function buildDemo() {
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  // Only panel UI, local notices and the in-memory simulator. No adapter or worker.
  for (const entry of ["LICENSE", "THIRD_PARTY_NOTICES.md", "src/shared/core.js", "sidepanel/assets", "sidepanel/app.js",
    "sidepanel/i18n.js", "sidepanel/messages.js", "sidepanel/styles.css", "sidepanel/workflows.js", "tests/fixtures/ui-preview.js"]) {
    await copy(entry);
  }
  await copy("scripts/demo/bridge.js", "sidepanel/bridge.js");
  await copy("scripts/demo/panel.css", "sidepanel/panel.css");
  await copy("scripts/demo/practice.js");
  for (const file of ["site.js", "site.css", "language.js", "watch.js", "watch.css", "captions.vtt"]) {
    await copy("scripts/demo/" + file, file);
  }
  await copy("docs/assets/rotom-pocket.mp4", "rotom-pocket.mp4");
  await copy("docs/assets/rotom-preview.jpg", "preview.jpg");
  await writeFile(path.join(out, ".nojekyll"), "");
  await writeFile(path.join(out, "src/shared/game-target.js"), 'export const GAME_ORIGIN = "https://demo.invalid";\n');
  const html = await readFile(path.join(root, "sidepanel/index.html"), "utf8");
  const policy = `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'">`;
  const sample = html.replace("<head>", "<head>\n    " + policy)
    .replace("</head>", '<link rel="icon" href="assets/rotom-icon.png">\n    <link rel="stylesheet" href="panel.css">\n  </head>')
    .replace("<body>", `<body>
    <aside class="demo-banner">
      <a href="../">← 返回演示</a>
      <span>示例存档</span>
      <button type="button" id="reset-demo">重置示例</button>
    </aside>`)
    .replace('id="first-guide"', 'id="first-guide" data-collapsed')
    .replace('id="native-backup-button"', 'id="native-backup-button" data-sample="模拟对局备份"')
    .replace('id="system-backup-button"', 'id="system-backup-button" data-sample="模拟账号备份"')
    .replace(/ *<div class="toolbar history-tools">[\s\S]*?<\/div>\n/, "")
    .replace("先到「备份」下载对局和账号两个文件，确认已保存。", "演示使用虚拟数据。可在「备份」模拟留存两份文件。")
    .replace("修改前分别下载，确认文件已保存。官网正式版不能通过菜单导入恢复。", "演示仅在内存中模拟备份，不下载文件，不读取你的存档。")
    .replace("这里保留最近 20 份记录，结果待确认的会额外留下。可逐份导出 JSON 用于排查，但 JSON 不能直接导入游戏。", "刷新演示会清空模拟记录。");
  await writeFile(path.join(out, "sidepanel/index.html"), sample);
  for (const page of ["index.html", "practice.html"]) {
    const source = await readFile(path.join(root, "scripts/demo", page), "utf8");
    await writeFile(path.join(out, page), source.replaceAll("{{version}}", EDITOR_VERSION));
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await buildDemo();
