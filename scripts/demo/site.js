import { panelLocale, preference } from "./sidepanel/i18n.js";

const frame = document.querySelector("#panel");
const language = document.querySelector("#language");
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
  if (!toggle) return;
  language.onclick = () => toggle.click();
  toggle.addEventListener("click", () => renderLanguage(page.documentElement.lang));
  renderLanguage(page.documentElement.lang);
  page.addEventListener("demo:run", event => balance(event.detail));
  balance(24000);
}

renderLanguage(panelLocale(preference("language"), navigator.language));
frame.addEventListener("load", bindPanel);
if (frame.contentDocument?.readyState === "complete") bindPanel();
document.querySelector("#reset").addEventListener("click", () => frame.contentWindow.location.reload());
