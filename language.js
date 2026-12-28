import { panelLocale, preference, remember } from "./sidepanel/i18n.js";

export let locale = panelLocale(preference("language"), navigator.language);

export function initLanguage(onChange) {
  const language = document.querySelector("#language");
  const url = new URL(location.href);
  const requested = url.searchParams.get("lang");
  const labels = [...document.querySelectorAll("[data-zh]")].map(node => [node, node.textContent]);
  if (requested === "zh" || requested === "en") {
    locale = requested === "zh" ? "zh-CN" : "en";
    remember("language", locale);
  }

  function render() {
    const zh = locale === "zh-CN";
    document.documentElement.lang = locale;
    for (const [node, en] of labels) node.textContent = zh ? node.dataset.zh : en;
    language.textContent = zh ? "English" : "中文";
    language.lang = zh ? "en" : "zh-CN";
    document.querySelector("#guide").href = "https://github.com/seu-yolo/pokerogue-save-editor/blob/main/"
      + (zh ? "README.md#安装" : "README.en.md#installation");
  }

  language.addEventListener("click", () => {
    locale = locale === "en" ? "zh-CN" : "en";
    remember("language", locale);
    if (url.searchParams.has("lang")) {
      url.searchParams.delete("lang");
      history.replaceState(null, "", url);
    }
    render();
    onChange?.();
  });
  render();
}
