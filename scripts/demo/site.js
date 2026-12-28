import { panelLocale, preference } from "./sidepanel/i18n.js";

const frame = document.querySelector("#panel");
const language = document.querySelector("#language");
const reset = document.querySelector("#reset");
const money = document.querySelector("#money");
const labels = [...document.querySelectorAll("[data-zh]")].map(node => [node, node.textContent]);
function renderLanguage(locale) {
  const zh = locale === "zh-CN";
  document.documentElement.lang = locale;
  for (const [node, en] of labels) node.textContent = zh ? node.dataset.zh : en;
  language.textContent = zh ? "English" : "中文";
  language.lang = zh ? "en" : "zh-CN";
  document.querySelector("#guide").href = "https://github.com/seu-yolo/pokerogue-save-editor/blob/main/"
    + (zh ? "README.md#安装" : "README.en.md#installation");
}

function balance(value) {
  money.textContent = value.toLocaleString("en");
  money.classList.toggle("changed", value !== 24000);
}

function bindPanel() {
  const page = frame.contentDocument;
  const toggle = page.querySelector("#language-button");
  frame.inert = false;
  frame.parentElement.removeAttribute("aria-busy");
  reset.disabled = language.disabled = false;
  if (!toggle) {
    reset.textContent = document.documentElement.lang === "en" ? "↻ Retry" : "↻ 重试";
    return;
  }
  frame.contentWindow.scrollTo(0, 0);
  language.onclick = () => toggle.click();
  toggle.addEventListener("click", () => renderLanguage(page.documentElement.lang));
  renderLanguage(page.documentElement.lang);
  page.addEventListener("demo:run", event => balance(event.detail));
  balance(24000);
}

renderLanguage(panelLocale(preference("language"), navigator.language));
frame.addEventListener("load", bindPanel);
if (frame.contentDocument?.readyState === "complete") bindPanel();
reset.addEventListener("click", () => {
  // Navigation is asynchronous. Don't let clicks reach the old sample save.
  frame.inert = true;
  frame.parentElement.setAttribute("aria-busy", "true");
  reset.disabled = language.disabled = true;
  reset.textContent = document.documentElement.lang === "en" ? "Resetting…" : "正在重置…";
  frame.contentWindow.location.reload();
});
