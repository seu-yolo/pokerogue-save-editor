// UI-only workflow controller. Game data and save operations stay behind the
// background/page adapter boundary; no game code is evaluated in this module.
import { preference, remember, setText } from "./i18n.js";

const NATURES = [
  ["勤奋", "无能力变化"], ["孤独", "攻击 ↑ · 防御 ↓"], ["勇敢", "攻击 ↑ · 速度 ↓"], ["固执", "攻击 ↑ · 特攻 ↓"], ["顽皮", "攻击 ↑ · 特防 ↓"],
  ["大胆", "防御 ↑ · 攻击 ↓"], ["坦率", "无能力变化"], ["悠闲", "防御 ↑ · 速度 ↓"], ["淘气", "防御 ↑ · 特攻 ↓"], ["乐天", "防御 ↑ · 特防 ↓"],
  ["胆小", "速度 ↑ · 攻击 ↓"], ["急躁", "速度 ↑ · 防御 ↓"], ["认真", "无能力变化"], ["爽朗", "速度 ↑ · 特攻 ↓"], ["天真", "速度 ↑ · 特防 ↓"],
  ["内敛", "特攻 ↑ · 攻击 ↓"], ["慢吞吞", "特攻 ↑ · 防御 ↓"], ["冷静", "特攻 ↑ · 速度 ↓"], ["害羞", "无能力变化"], ["马虎", "特攻 ↑ · 特防 ↓"],
  ["温和", "特防 ↑ · 攻击 ↓"], ["温顺", "特防 ↑ · 防御 ↓"], ["自大", "特防 ↑ · 速度 ↓"], ["慎重", "特防 ↑ · 特攻 ↓"], ["浮躁", "无能力变化"],
];

const PAGE_SIZE = 40;

export function collectionPage(species, query, filter, requestedPage = 1, favorites = new Set()) {
  const term = query.trim().toLowerCase();
  const exact = /^#\d+$/.test(term);
  const number = /^#?\d+$/.test(term) ? String(Number(term.replace(/^#/, ""))) : null;
  const matches = species.filter(row => {
    if (filter === "favorites" && !favorites.has("s-" + row.id)) return false;
    if (filter === "owned" && !row.owned || filter === "missing" && row.owned || filter === "legendary" && !row.legendary) return false;
    if (exact) return String(row.id) === number;
    return !term || [row.name, row.alias].some(name => name?.toLowerCase().includes(term)) || (number !== null && String(row.id).includes(number));
  });
  // Put an exact number before partial matches, keeping the game's order otherwise.
  const index = number === null ? -1 : matches.findIndex(row => String(row.id) === number);
  if (index > 0) matches.unshift(...matches.splice(index, 1));
  const pages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const page = Math.max(1, Math.min(requestedPage, pages));
  return { page, pages, count: matches.length, rows: matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) };
}

export function voucherChanges(inputs, counts) {
  return inputs.map(input => ({ type: "setVoucher", key: input.dataset.voucherKey, value: Number(input.value) }))
    .filter(operation => operation.value !== counts[operation.key]);
}

export function createWorkflows(api) {
  const { state, send, setBusy, createElement, presentError, responseError, toast,
    isUncertainResponse, isVerifiedResponse, engageSafetyLock, loadBackups,
    refreshAll, invalidatePreview } = api;
  const $ = selector => document.querySelector(selector);
  const ui = { tab: "run", catalog: null, page: 1, pages: 1, selected: null, preview: null, items: [], pending: [] };

  // Local shortcuts store only catalog IDs, never ownership or game data.
  const favorites = new Set((preference("favorites") || "").split(",").filter(Boolean));
  function syncStar(button, key) {
    const active = favorites.has(key);
    button.setAttribute("aria-pressed", String(active));
    setText(button, active ? "移出常用" : "加入常用");
  }
  function toggleStar(key) {
    if (favorites.has(key)) favorites.delete(key);
    else favorites.add(key);
    if (!remember("favorites", [...favorites].join(","))) toast("无法保存本机偏好，本次设置仅在当前页面有效。", "warning");
  }
  function syncItemStar() {
    const id = $("#item-select").value;
    $("#item-star").hidden = !id;
    syncStar($("#item-star"), "i-" + id);
  }

  function closePreview() {
    ui.preview = null;
    $("#account-preview").close();
  }

  function switchPage(tab) {
    const success = $(".toast.success");
    if (success) success.hidden = true;
    ui.tab = tab;
    $(".app-shell").dataset.page = tab;
    for (const panel of document.querySelectorAll("[data-view]")) panel.hidden = panel.dataset.view !== tab;
    for (const button of document.querySelectorAll("[data-tab]")) {
      const selected = button.dataset.tab === tab;
      button.setAttribute("aria-selected", String(selected)); button.tabIndex = selected ? 0 : -1;
    }
    $(".sticky-actions").hidden = tab !== "run";
    $("#preview-card").hidden = tab !== "run" || !state.preview;
    closePreview();
    window.scrollTo({ top: 0, behavior: "instant" });
    if (tab === "collection" && state.model && !ui.catalog) void loadCollection();
  }

  function renderVouchers(model) {
    const list = $("#voucher-list"); list.replaceChildren();
    const labels = ["普通券", "高级券", "豪华券", "金券"];
    for (const [key, value] of Object.entries(model.account?.voucherCounts || {})) {
      if (!/^[0-3]$/.test(key)) continue;
      const label = createElement("label", { className: "field" });
      label.append(createElement("span", { text: labels[Number(key)] }));
      const input = createElement("input", { type: "number" });
      input.min = "0"; input.max = "9999"; input.step = "1"; input.value = String(value); input.dataset.voucherKey = key;
      label.append(input); list.append(label);
    }
    if (!list.children.length) list.append(createElement("p", { className: "section-note", text: "当前页面没有可编辑的抽奖券记录。" }));
  }

  async function loadCollection() {
    if (!state.model || state.busy) return;
    resetCollection();
    if (!state.model.account?.canEditCollection) {
      setText($("#collection-status"), "当前版本无法读取图鉴。要保存已有收藏，请到「备份」下载账号 .prsv。");
      return;
    }
    try {
      setBusy(true, "正在加载图鉴…");
      const response = await send({ type: "COLLECTION_CATALOG" });
      if (!response.ok) throw responseError(response, "无法读取图鉴");
      ui.catalog = response;
      renderResults();
    } catch (error) { setText($("#collection-status"), error.message); presentError(error); }
    finally { setBusy(false); }
  }

  function resetCollection() {
    ui.catalog = null; ui.selected = null; ui.page = 1; ui.pages = 1;
    closePreview();
    $("#collection-form").hidden = true;
    $("#species-results").replaceChildren();
    $("#species-pager").hidden = true;
    setText($("#collection-status"), "进入对局后，即可加载图鉴。");
  }

  function updatePager() {
    $("#species-prev").disabled = state.busy || ui.page <= 1;
    $("#species-next").disabled = state.busy || ui.page >= ui.pages;
  }

  function renderResults(requestedPage = 1) {
    if (!ui.catalog) return;
    const { species, eggMovesAvailable } = ui.catalog;
    const { page, pages, rows, count } = collectionPage(species, $("#species-search").value, $("#species-filter").value, requestedPage, favorites);
    ui.page = page; ui.pages = pages;
    if (ui.selected && !rows.includes(ui.selected)) {
      ui.selected = null; closePreview(); $("#collection-form").hidden = true;
    }
    if (ui.selected) syncStar($("#species-star"), "s-" + ui.selected.id);
    const owned = species.filter(row => row.owned).length;
    setText($("#collection-status"), `已解锁 ${owned} / ${species.length} · 匹配 ${count} 只${eggMovesAvailable ? "" : " · 蛋招式数据暂不可用"}`);
    $("#species-pager").hidden = pages <= 1;
    setText($("#species-page"), `第 ${page} / ${pages} 页`);
    updatePager();
    const list = $("#species-results");
    list.replaceChildren(); list.scrollTop = 0;
    for (const row of rows) {
      const button = createElement("button", { className: "species-result", type: "button" });
      button.setAttribute("aria-pressed", String(ui.selected?.id === row.id));
      button.append(createElement("small", { text: `#${row.id}` }), createElement("strong", { text: row.name, en: row.alias || row.name }),
        createElement("span", { className: `chip ${row.owned ? "chip-safe" : "chip-neutral"}`, text: row.owned ? "已解锁" : "未解锁" }));
      button.classList.toggle("is-favorite", favorites.has("s-" + row.id));
      button.addEventListener("click", () => {
        list.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed", "false");
        button.setAttribute("aria-pressed", "true");
        selectSpecies(row);
      });
      list.append(button);
    }
    if (!count) list.append(createElement("p", { className: "section-note", text: "没找到，换个名称、编号或筛选条件试试。" }));
  }

  function choices(target, rows, field, title) {
    const list = $(target); list.replaceChildren();
    for (const row of rows) {
      const label = createElement("label", { className: "choice" });
      const input = createElement("input", { type: "checkbox" });
      input.dataset.unlockField = field; input.value = String(row.index);
      input.checked = row.owned; input.disabled = row.owned; input.dataset.locked = String(row.owned);
      const text = createElement("span");
      text.append(createElement("strong", { text: title(row) }), createElement("small", {
        text: row.owned ? `已解锁${field === "natures" ? ` · ${NATURES[row.index][1]}` : ""}`
          : row.rare ? "稀有蛋招式" : field === "natures" ? NATURES[row.index][1] : "勾选后解锁",
      }));
      label.append(input, text); list.append(label);
    }
    if (!rows.length) list.append(createElement("p", { className: "section-note", text: "当前版本没有可用数据。" }));
  }

  function selectSpecies(row) {
    closePreview(); ui.selected = row;
    $("#collection-form").hidden = false;
    syncStar($("#species-star"), "s-" + row.id);
    setText($("#species-title"), row.name, row.alias || row.name);
    setText($("#species-owned"), row.owned ? "补充解锁" : "新收藏");
    $("#species-owned").className = `chip ${row.owned ? "chip-safe" : "chip-neutral"}`;
    const shiny = $("#starter-shiny"); shiny.value = "keep";
    for (const option of shiny.options) option.disabled = /^[0-2]$/.test(option.value) && !row.shinies.includes(Number(option.value));
    const forms = $("#starter-form"); forms.replaceChildren();
    for (const form of row.forms) {
      const option = createElement("option", { text: `${form.name}${form.owned ? " · 已拥有" : ""}` }); option.value = String(form.index); forms.append(option);
    }
    choices("#starter-natures", row.natures, "natures", value => NATURES[value.index][0]);
    choices("#starter-egg-moves", row.eggMoves, "eggMoves", value => value.name);
    choices("#starter-abilities", row.abilities, "abilities", value => `${value.name}${value.index === 2 ? " · 隐藏特性" : ""}`);
    api.updateActionState();
    $("#collection-form").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }

  async function previewAccount(operations) {
    try {
      if (state.safetyLock || !state.model || state.model.readOnly) throw new Error("当前不可写入，请先刷新确认游戏状态");
      setBusy(true, "正在生成预览…");
      const response = await send({ type: "ACCOUNT_PREVIEW", accountIdentity: state.model.run.accountIdentity, operations });
      if (!response.ok) throw responseError(response, "账号预览失败");
      if (!response.diffs.length) { toast("这些内容你已经拥有！", "warning"); return; }
      ui.preview = response;
      const list = $("#account-preview-list"); list.replaceChildren();
      for (const diff of response.diffs) {
        const row = createElement("div", { className: "diff-row" });
        const natureName = value => String(value).replace(/性格 #(\d+)/g, (_match, index) => NATURES[Number(index) - 1]?.[0] || index);
        row.append(createElement("span", { text: natureName(diff.label) }), createElement("strong", { text: `${natureName(diff.before)} → ${natureName(diff.after)}` })); list.append(row);
      }
      $("#account-preview").showModal();
    } catch (error) { closePreview(); presentError(error); }
    finally { setBusy(false); if (ui.preview) $("#account-cancel-button").focus(); }
  }

  async function saveAccount() {
    const preview = ui.preview;
    if (!preview || state.safetyLock) return;
    const clientRequestId = crypto.randomUUID();
    try {
      closePreview();
      setBusy(true, "正在备份并保存账号修改…");
      let response;
      try { response = await send({ type: "ACCOUNT_COMMIT", clientRequestId, operations: preview.operations,
        accountIdentity: state.model.run.accountIdentity, expectedSystem: preview.expectedSystem, expectedSystemJson: preview.expectedSystemJson }); }
      catch (error) { engageSafetyLock({ action: "commit", clientRequestId, message: `账号保存通信中断：${error.message}` }); closePreview(); await loadBackups().catch(() => {}); return; }
      closePreview();
      if (isUncertainResponse(response)) { engageSafetyLock({ action: "commit", response, clientRequestId }); await loadBackups(); return; }
      if (!isVerifiedResponse(response)) throw responseError(response, "账号保存失败");
      toast(response.auditWarning ? `${response.message}；${response.auditWarning}` : response.message,
        response.auditWarning ? "warning" : "success", response.auditWarning ? 9000 : 6500);
      resetCollection();
      await refreshAll({ quiet: true });
    } catch (error) { presentError(error); }
    finally { setBusy(false); if (ui.tab === "collection" && !state.safetyLock) void loadCollection(); }
  }

  async function loadItems() {
    if (!state.model || state.busy) return;
    try {
      setBusy(true, "正在加载道具…");
      const response = await send({ type: "ITEM_CATALOG" });
      if (!response.ok) throw responseError(response, "道具读取失败");
      ui.items = response.items; renderItems();
      if (!response.items.length) throw new Error("当前版本未识别到可添加道具");
    } catch (error) { setText($("#item-description"), error.message); presentError(error); }
    finally { setBusy(false); }
  }

  function renderItems() {
    const select = $("#item-select"); const previous = select.value;
    const query = $("#item-search").value.trim().toLowerCase(); select.replaceChildren();
    const matches = ui.items.filter(item => `${item.name} ${item.id}`.toLowerCase().includes(query));
    const pinned = item => favorites.has("i-" + item.id);
    for (const item of matches.sort((a, b) => Number(pinned(b)) - Number(pinned(a)))) {
      const option = createElement("option", { text: (pinned(item) ? "★ " : "") + item.name }); option.value = item.id; select.append(option);
    }
    if ([...select.options].some(option => option.value === previous)) select.value = previous;
    select.disabled = !select.options.length || state.model?.readOnly; syncItemStar(); updateItem(true);
  }

  function itemAvailability(item) {
    const pokemonId = item?.held ? Number($("#item-owner").value) : null;
    const limit = item?.limits?.find(row => row.pokemonId === pokemonId);
    if (!limit || ![limit.currentStackCount, limit.maxStackCount, limit.virtualStackCount].every(Number.isSafeInteger)) return null;
    const input = limit.modifierFingerprint == null ? null : [...document.querySelectorAll("[data-modifier-fingerprint]")]
      .find(control => control.dataset.modifierFingerprint === limit.modifierFingerprint);
    const current = input ? Number(input.value) : limit.currentStackCount;
    const queued = ui.pending.find(row => row.itemId === item.id && row.pokemonId === pokemonId)?.count || 0;
    if (!Number.isSafeInteger(current) || current < (input ? 1 : 0) || current > limit.maxStackCount - limit.virtualStackCount) return null;
    return { ...limit, pokemonId, current, queued, remaining: Math.max(0, limit.maxStackCount - limit.virtualStackCount - current - queued) };
  }

  function updateItem(resetCount = false) {
    const item = ui.items.find(row => row.id === $("#item-select").value);
    const limit = itemAvailability(item);
    const locked = !state.model || state.model.readOnly || Boolean(state.safetyLock) || state.busy;
    setText($("#item-description"), item?.description || "选个道具，给队伍补点装备。");
    setText($("#item-limit"), !item ? "加载列表后，会显示游戏里的实际层数上限。" : !limit
      ? "暂时无法确定可添加数量。请检查现有道具层数，或重新加载列表。"
      : `当前 ${limit.currentStackCount} / 上限 ${limit.maxStackCount} 层${limit.current !== limit.currentStackCount ? ` · 已改为 ${limit.current} 层` : ""}${limit.virtualStackCount ? ` · 临时 ${limit.virtualStackCount} 层` : ""}${limit.queued ? ` · 待添加 ${limit.queued} 层` : ""} · ${limit.remaining ? `还能添加 ${limit.remaining} 层` : "已达到上限"}`);
    const count = $("#item-count");
    if (limit) count.max = String(limit.remaining);
    else count.removeAttribute("max");
    count.disabled = locked || !limit?.remaining;
    if (resetCount && limit?.remaining && (!Number.isSafeInteger(Number(count.value)) || Number(count.value) < 1 || Number(count.value) > limit.remaining)) count.value = "1";
    const validCount = Number.isSafeInteger(Number(count.value)) && Number(count.value) >= 1 && Number(count.value) <= (limit?.remaining || 0);
    $("#item-owner").disabled = !item?.held || locked;
    $("#item-queue-button").disabled = locked || !validCount;
  }

  function queueItem() {
    try {
      const item = ui.items.find(row => row.id === $("#item-select").value);
      if (!item || state.busy || state.safetyLock || state.model?.readOnly) throw new Error("请选择可添加的道具");
      const limit = itemAvailability(item);
      if (!limit) throw new Error("请重新加载道具列表，再检查现有层数");
      if (!limit.remaining) throw new Error("这个道具已经达到游戏上限了");
      const count = Number($("#item-count").value);
      if (!Number.isSafeInteger(count) || count < 1 || count > limit.remaining) throw new Error(`这次还能添加 ${limit.remaining} 层，请输入 1–${limit.remaining}`);
      const { pokemonId } = limit;
      const existing = ui.pending.find(row => row.itemId === item.id && row.pokemonId === pokemonId);
      if (existing) existing.count += count;
      else ui.pending.push({ type: "addModifier", itemId: item.id, pokemonId, count });
      renderQueue(); invalidatePreview();
    } catch (error) { presentError(error); }
  }

  function renderQueue() {
    const list = $("#item-queue"); list.replaceChildren();
    for (const [index, operation] of ui.pending.entries()) {
      const row = createElement("div", { className: "queue-row" });
      row.append(createElement("span", { text: `${ui.items.find(item => item.id === operation.itemId)?.name || operation.itemId} × ${operation.count}${operation.pokemonId ? ` · ${state.model.party.find(member => member.id === operation.pokemonId)?.name || "队伍成员"}` : ""}` }));
      const remove = createElement("button", { className: "mini-button", type: "button", text: "移除" });
      remove.addEventListener("click", () => { ui.pending.splice(index, 1); renderQueue(); invalidatePreview(); }); row.append(remove); list.append(row);
    }
    updateItem(true);
  }

  function updateActionState(writeLocked) {
    for (const control of document.querySelectorAll("#collection-form input, #collection-form select, #collection-form button, #voucher-form input, #voucher-form button")) {
      control.disabled = state.busy || writeLocked || !state.model?.account?.canEditCollection || control.dataset.locked === "true";
    }
    for (const button of document.querySelectorAll("[data-tab]")) button.disabled = state.busy;
    $("#account-commit-button").disabled = state.busy || writeLocked || !ui.preview;
    $("#account-cancel-button").disabled = state.busy && !ui.preview;
    $("#account-backup").disabled = state.busy;
    for (const id of ["#collection-load-button", "#species-search", "#species-filter"]) {
      $(id).disabled = state.busy || !state.model?.account?.canEditCollection;
    }
    updatePager();
    $("#item-load-button").disabled = state.busy || writeLocked;
    updateItem();
  }

  function renderModel(model) {
    ui.pending = []; resetCollection(); renderQueue(); renderVouchers(model);
    ui.items = []; renderItems();
    const owners = $("#item-owner"); owners.replaceChildren();
    for (const pokemon of model.party) { const option = createElement("option", { raw: pokemon.name }); option.value = String(pokemon.id); owners.append(option); }
  }

  function appendPending(result) {
    for (const operation of ui.pending) {
      result.operations.push({ ...operation });
      const owner = operation.pokemonId == null ? "" : ` · ${state.model.party.find(member => member.id === operation.pokemonId)?.name || "队伍成员"}`;
      result.diffs.push({ label: ui.items.find(item => item.id === operation.itemId)?.name || operation.itemId, before: "当前道具", after: `增加 ${operation.count} 层${owner}` });
    }
  }

  function init() {
    // Keep each tab's complete content inside its accessible tab panel.
    $("#view-gacha").append($(".egg-card"));
    $("#view-backup").append($(".history-card"));
    $("#editor-form").append($(".encounter-card"));
    for (const nested of document.querySelectorAll(".egg-card, .history-card, .encounter-card")) { nested.removeAttribute("data-view"); nested.hidden = false; }
    for (const button of document.querySelectorAll("[data-tab]")) {
      button.addEventListener("click", () => switchPage(button.dataset.tab));
      button.addEventListener("keydown", event => {
        const tabs = [...document.querySelectorAll("[data-tab]")]; const index = tabs.indexOf(button);
        const next = event.key === "ArrowRight" ? (index + 1) % tabs.length : event.key === "ArrowLeft" ? (index + tabs.length - 1) % tabs.length : event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : null;
        if (next != null) { event.preventDefault(); tabs[next].focus(); switchPage(tabs[next].dataset.tab); }
      });
    }
    $("#collection-load-button").addEventListener("click", () => void loadCollection());
    $("#species-search").addEventListener("input", () => renderResults());
    $("#species-filter").addEventListener("change", () => renderResults());
    $("#species-prev").addEventListener("click", () => renderResults(ui.page - 1));
    $("#species-next").addEventListener("click", () => renderResults(ui.page + 1));
    $("#collection-form").addEventListener("change", closePreview);
    $("#collection-form").addEventListener("submit", event => {
      event.preventDefault(); if (!ui.selected) return;
      const operation = { type: "unlockStarter", speciesId: ui.selected.id, shiny: $("#starter-shiny").value, formIndex: Number($("#starter-form").value) };
      for (const field of ["natures", "eggMoves", "abilities"]) operation[field] = [...document.querySelectorAll(`[data-unlock-field="${field}"]:checked:not(:disabled)`)].map(input => Number(input.value));
      void previewAccount([operation]);
    });
    $("#voucher-form").addEventListener("input", closePreview);
    $("#voucher-form").addEventListener("submit", event => {
      event.preventDefault();
      const inputs = [...document.querySelectorAll("[data-voucher-key]")];
      if (inputs.some(input => !/^\d+$/.test(input.value))) { toast("抽奖券数量请输入非负整数", "warning"); return; }
      const operations = voucherChanges(inputs, state.model.account.voucherCounts);
      if (!operations.length) { closePreview(); toast("券数未变，无需保存。", "warning"); return; }
      void previewAccount(operations);
    });
    $("#account-commit-button").addEventListener("click", () => void saveAccount());
    $("#account-cancel-button").addEventListener("click", closePreview);
    $("#account-preview").addEventListener("cancel", closePreview);
    $("#item-load-button").addEventListener("click", () => void loadItems()); $("#item-search").addEventListener("input", renderItems);
    $("#item-select").addEventListener("change", () => { syncItemStar(); updateItem(true); });
    $("#item-star").addEventListener("click", () => {
      if (state.busy || !$("#item-select").value) return;
      toggleStar("i-" + $("#item-select").value);
      renderItems();
    });
    $("#species-star").addEventListener("click", () => {
      if (state.busy || !ui.selected) return;
      toggleStar("s-" + ui.selected.id);
      renderResults(ui.page);
      if (!ui.selected) $("#species-filter").focus();
    });
    $("#item-owner").addEventListener("change", () => updateItem(true));
    $("#item-count").addEventListener("input", () => updateItem());
    $("#editor-form").addEventListener("input", event => { if (event.target.dataset.modifierFingerprint) updateItem(); });
    $("#item-queue-button").addEventListener("click", queueItem);
    switchPage("run");
  }
  return { init, renderModel, updateActionState, appendPending, refreshCollection: () => ui.tab === "collection" && !ui.catalog ? loadCollection() : Promise.resolve() };
}
