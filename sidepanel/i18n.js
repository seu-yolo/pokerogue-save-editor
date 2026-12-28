import { messages } from "./messages.js";

export function panelLocale(saved, browser) {
  if (saved === "zh-CN" || saved === "en") return saved;
  return /^zh(?:-|$)/i.test(browser) ? "zh-CN" : "en";
}

export function preference(key) {
  try { return localStorage.getItem("rotom." + key); }
  catch { return null; }
}

export function remember(key, value) {
  try { localStorage.setItem("rotom." + key, value); return true; }
  catch { return false; }
}

// Translate only display strings. Never replace names, numbers or fields in a
// request, snapshot, error record or file. Keep unrecognized diagnostics intact.
const stats = { 攻击: "Atk", 特攻: "Sp. Atk", 防御: "Def", 特防: "Sp. Def", 速度: "Speed" };
const patterns = [
  [/^已识别游戏 (.+)。进入对局，等到可以选择招式时点「刷新」。$/, "Game $1 detected. Start a run, wait for move selection and click Refresh."],
  [/^游戏 (.+) 尚未验证，暂不支持修改。进入对局后点「刷新」查看可用的备份选项。$/, "Game $1 is unverified. Enter a run and click Refresh to see backup options."],
  [/^请先打开 (.+) 并进入一个对局$/, "Open $1 and enter a run first."],
  [/^当前标签页不是 (.+)$/, "Open $1 and keep that tab active."],
  [/^游戏版本 (.+) 尚未验证$/, "Game $1 is unverified."],
  [/^当前是“(.+)”，请回到可选择招式的指令阶段$/, "Phase $1. Return to move selection."],
  [/^存档 (\d+)$/, "Slot $1"],
  [/^已预览 (\d+) 项 · 请核对后保存$/, "Review changes ($1) before saving"],
  [/^已解锁 (\d+) \/ (\d+) · 匹配 (\d+) 只$/, "Unlocked $1 / $2 · Matches $3"],
  [/^第 (\d+) \/ (\d+) 页$/, "Page $1 / $2"],
  [/^当前 IV：(.*?) · PP 已用：(.*)$/, (_, iv, pp) => "IVs: " + iv + " · PP used: " + english(pp)],
  [/^当前页面仍不可安全写入：(.*)$/, (_, reason) => "Editing is still locked. " + english(reason)],
  [/^持有者：(.*)$/, "Holder: $1"],
  [/^种子（只读）：(.*)$/, "Seed (read-only): $1"],
  [/^上限 (\d+)$/, "Max $1"],
  [/^槽位 (\d+)$/, "Slot $1"],
  [/^第 (\d+) 波$/, "Wave $1"],
  [/^游戏 ([\d.]+)$/, "Game $1"],
  [/^(\d+) 项$/, (_, count) => count === "1" ? "1 item" : count + " items"],
  [/^(\d+) 份$/, (_, count) => count === "1" ? "1 record" : count + " records"],
  [/^已添加 (\d+) 枚随机传说蛋；内容将在正常孵化时揭晓$/, "Added $1 Legendary Egg(s). Hatch to reveal the contents."],
  [/^(.+)必须是十进制整数$/, (_, name) => english(name) + " must be a whole number."],
  [/^(.+)必须在 ([\d–]+) 之间$/, (_, name, range) => english(name) + " must be within " + range + "."],
  [/^蛋列表最多保存 (\d+) 枚；当前 (\d+) 枚，最多还能添加 (\d+) 枚$/, "Egg limit $1. You have $2 and can add $3 more."],
  [/^(.+) 的亲密度$/, "$1 friendship"],
  [/^(.+) 的层数$/, "$1 stacks"],
  [/^这次还能添加 (\d+) 层，请输入 1–\d+$/, "Enter 1–$1 more stacks."],
  [/^当前 (\d+) \/ 上限 (\d+) 层$/, "Current $1 / Max $2"],
  [/^已改为 (\d+) 层$/, "Edited to $1"],
  [/^临时 (\d+) 层$/, "Temporary $1"],
  [/^待添加 (\d+) 层$/, "Queued $1"],
  [/^还能添加 (\d+) 层$/, "Room for $1"],
  [/^增加 (\d+) 层$/, "Add $1"],
  [/^已核对页面 ([^·]+)$/, "Page checked $1"],
  [/^更新 ([^·]+)$/, "Updated $1"],
  [/^完整快照 SHA-256 ([^·]+)$/, "Full SHA-256 $1"],
  [/^缓存前 ([^·]+)$/, "Cache before $1"],
  [/^缓存后 ([^·]+)$/, "Cache after $1"],
  [/^编辑域 ([^·]+)$/, "Editable fields $1"],
  [/^已锁定：(.*)$/, (_, reason) => "Locked · " + english(reason)],
  [/^审计警告：(.*)$/, (_, reason) => "Audit warning · " + english(reason)],
  [/^事务 (.+)$/, "Record $1"],
  [/^完整快照 SHA-256 有效：槽位 (\d+)，第 (\d+) 波，状态“(.+)”$/, (_, slot, wave, status) => "Snapshot verified · Slot " + slot + " · Wave " + wave + " · " + english(status)],
  [/^(攻击|特攻|防御|特防|速度) (↑|↓)$/, (_, stat, arrow) => stats[stat] + " " + arrow],
];

export function english(value) {
  const source = String(value).trim();
  if (!/[\u3400-\u9fff]/.test(source)) return String(value);
  if (Object.hasOwn(messages, source)) return messages[source];
  for (const [pattern, translation] of patterns) {
    if (pattern.test(source)) return source.replace(pattern, translation);
  }
  // A few values from the adapter combine individual labels or diagnostics.
  for (const separator of [" · ", " → ", "；", "、"]) {
    if (source.includes(separator)) return source.split(separator).map(english)
      .join(separator === "、" ? ", " : separator === "；" ? " " : separator);
  }
  return source;
}

export let locale = "zh-CN";
const originals = new WeakMap();

export function t(zh, en) {
  return locale === "en" ? (en ?? english(zh)) : String(zh);
}

// Bind text nodes, not form elements. Switching language leaves unsaved input,
// the preview, focus, selected tab and pending writes untouched.
export function setText(element, zh, en) {
  const value = t(zh, en);
  if (element.textContent !== value) element.textContent = value;
  if (element.firstChild) originals.set(element.firstChild, [String(zh), en]);
}

export function initLanguage(onStorageError) {
  const button = document.querySelector("#language-button");
  const attributes = [];
  for (const attribute of ["aria-label", "title", "placeholder"]) {
    for (const node of document.querySelectorAll("[" + attribute + "]")) {
      if (node !== button) attributes.push([node, attribute, node.getAttribute(attribute)]);
    }
  }
  function apply(next, initial = false) {
    locale = next;
    document.documentElement.lang = locale;
    const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (initial && /[\u3400-\u9fff]/.test(node.data)) {
        const source = node.data.trim();
        originals.set(node, [node.data, node.data.replace(source, () => english(source))]);
      }
      const original = originals.get(node);
      if (original) node.data = t(...original);
    }
    for (const [node, attr, zh] of attributes) node.setAttribute(attr, t(zh));
    button.textContent = t("EN", "中文");
    button.lang = t("en", "zh-CN");
    button.setAttribute("aria-label", t("Switch to English", "切换为中文"));
    button.title = button.getAttribute("aria-label");
  }
  apply(panelLocale(preference("language"), globalThis.chrome?.i18n?.getUILanguage?.() || navigator.language), true);
  button.addEventListener("click", () => {
    apply(locale === "en" ? "zh-CN" : "en");
    if (!remember("language", locale)) onStorageError();
  });
}
