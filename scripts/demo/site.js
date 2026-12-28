import { panelLocale, preference, remember } from "./sidepanel/i18n.js";
import { practice } from "./scripts/demo/practice.js";

const steps = {
  choose: [
    ["两只宝可梦都不到半血了", "Both are below half HP"],
    ["先选「一键全恢复」。等你确认保存，HP 才会变。", "Choose Heal all. HP won’t change until you save."],
    ["一键全恢复", "Heal all"],
  ],
  selected: [
    ["已选中全队恢复", "Heal all selected"],
    ["HP 和 PP 都会回满，异常状态也会清除。", "This restores HP and PP and clears status conditions. Preview the HP change."],
    ["预览", "Preview"],
  ],
  preview: [
    ["预览 · 尚未保存", "Preview · Not saved yet"],
    ["斜纹部分是即将恢复的 HP，保存后生效。", "The stripes show how much HP you’ll gain. Save to fill both bars."],
    ["保存当前对局", "Save run"],
  ],
  saved: [
    ["已保存，全队满血！", "Saved! Everyone’s at full HP."],
    ["试试撤销。等你继续战斗，进度变了，就没法撤销这次修改了。", "Try undoing this edit. You can only undo while the run is unchanged."],
    ["撤销上次局内修改", "Undo last run edit"],
  ],
  undone: [
    ["已撤销，HP 和原来一样了", "Original HP restored"],
    ["只有局内修改能这样撤销。收藏、券和蛋会影响整个账号。", "Undo is for runs only. Starters, vouchers and eggs affect every slot."],
    ["再试一次", "Try again"],
  ],
};

const $ = selector => document.querySelector(selector);
const labels = [...document.querySelectorAll("[data-zh]")].map(node => [node, node.textContent]);
const names = { Pikachu: "皮卡丘", Swampert: "巨沼怪" };
const language = $("#language");
const action = $("#action");
const url = new URL(location.href);
const requested = url.searchParams.get("lang");
let locale = panelLocale(preference("language"), navigator.language);
if (requested === "zh" || requested === "en") {
  locale = requested === "zh" ? "zh-CN" : "en";
  remember("language", locale);
}
let lesson, state;

function render() {
  const zh = locale === "zh-CN";
  const { step, model } = state;
  const [title, explanation, button] = steps[step];
  const text = pair => pair[zh ? 0 : 1];
  $("#step-title").textContent = text(title);
  $("#explain").textContent = text(explanation);
  action.textContent = text(button);
  $("#reset").hidden = step === "choose" || step === "undone";
  $(".practice").dataset.step = step;
  for (const item of document.querySelectorAll("[data-for]")) {
    if (item.dataset.for === step) item.setAttribute("aria-current", "step");
    else item.removeAttribute("aria-current");
  }
  $("#wave").textContent = zh ? "第 " + model.run.waveIndex + " 波" : "Wave " + model.run.waveIndex;
  $("#team").replaceChildren(...model.party.map(p => {
    const member = $("#member").content.firstElementChild.cloneNode(true);
    member.querySelector("strong").textContent = zh ? names[p.name] ?? p.name : p.name;
    member.querySelector("small").textContent = "Lv. " + p.level;
    const bar = member.querySelector("progress");
    bar.max = p.maxHp;
    bar.value = p.hp;
    const hp = member.querySelector(".hp");
    hp.textContent = p.hp + (step === "preview" ? " → " : " / ") + p.maxHp;
    return member;
  }));
}

function renderLanguage() {
  const zh = locale === "zh-CN";
  document.documentElement.lang = locale;
  for (const [node, en] of labels) node.textContent = zh ? node.dataset.zh : en;
  language.textContent = zh ? "English" : "中文";
  language.lang = zh ? "en" : "zh-CN";
  $("#guide").href = "https://github.com/seu-yolo/pokerogue-save-editor/blob/main/"
    + (zh ? "README.md#安装" : "README.en.md#installation");
  if (state) render();
}

async function advance(restart = false) {
  try {
    if (restart || state?.step === "undone") lesson = practice();
    state = (await lesson.next()).value;
    render();
    action.disabled = false;
  } catch (error) {
    console.error(error);
    state = null;
    action.disabled = true;
    $("#step-title").textContent = locale === "zh-CN" ? "演示出错，请点重来" : "Couldn’t run the sample. Choose Restart.";
    $("#explain").textContent = error.message;
    $("#reset").hidden = false;
  }
}

language.addEventListener("click", () => {
  locale = locale === "en" ? "zh-CN" : "en";
  remember("language", locale);
  if (requested) {
    url.searchParams.delete("lang");
    history.replaceState(null, "", url);
  }
  renderLanguage();
});
action.addEventListener("click", () => advance());
$("#reset").addEventListener("click", async () => {
  await advance(true);
  action.focus();
});
renderLanguage();
await advance(true);
