import { createDemo } from "../tests/fixtures/ui-preview.js";
import { messages } from "./messages.js";

Object.assign(messages, {
  "← 返回演示": "← Back to demo",
  "示例存档": "Sample save",
  "重置示例": "Reset sample",
  "演示使用虚拟数据。可在「备份」模拟留存两份文件。": "Sample data only. Try both simulated backups.",
  "演示仅在内存中模拟备份，不下载文件，不读取你的存档。": "Memory only. No files are read or downloaded.",
  "刷新演示会清空模拟记录。": "Reloading the demo clears this history.",
  "模拟对局备份": "Simulate run backup",
  "盖欧卡": "Kyogre", "超梦": "Mewtwo", "皮卡丘": "Pikachu", "烈空坐": "Rayquaza", "火焰鸟": "Moltres",
  "模拟账号备份": "Simulate account backup",
});

document.querySelector("#reset-demo")?.addEventListener("click", () => {
  document.body.inert = true;
  location.reload();
});

const simulate = createDemo(new URLSearchParams(location.search));
export async function sendMessage(message) {
  const response = await simulate(message);
  if (response.ok && message.type.startsWith("EXPORT_")) {
    const id = message.type === "EXPORT_NATIVE" ? "#native-backup-button" : "#system-backup-button";
    document.querySelector(id).classList.add("sample-saved");
  }
  return response;
}
