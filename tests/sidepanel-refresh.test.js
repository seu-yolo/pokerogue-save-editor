import { english, setText } from "../sidepanel/i18n.js";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import { EDITOR_VERSION } from "../src/shared/core.js";

const source = await readFile(new URL("../sidepanel/app.js", import.meta.url), "utf8");
const html = await readFile(new URL("../sidepanel/index.html", import.meta.url), "utf8");
function functionSource(name) {
  const start = source.indexOf(`async function ${name}(`);
  assert.ok(start >= 0);
  return source.slice(start, source.indexOf("\n}", start) + 2);
}
function fixture({ disconnected = false, rejectAcknowledgement = false, busy = false, adapterVersion = EDITOR_VERSION } = {}) {
  const state = { busy, model: null, preview: {}, safetyLock: { lockId: "existing-lock" } };
  const editor = { hidden: false };
  const events = [];
  const context = vm.createContext({
    state, EDITOR_VERSION, $: () => editor,
    setBusy: value => { state.busy = value; events.push(["busy", value]); },
    send: async ({ type }) => {
      assert.equal(type, "INSPECT");
      events.push(["inspect"]);
      if (disconnected) return { ok: false, adapterVersion, code: disconnected, message: "无法连接游戏" };
      return { ok: true, adapterVersion, model: { readOnly: false, capabilities: { nativeBackup: true } } };
    },
    responseError: result => Object.assign(new Error(result.message), { code: result.code }),
    renderModel: model => { state.model = model; editor.hidden = false; },
    loadBackups: async () => { events.push(["backups"]); },
    resolveSafetyLockAfterRefresh: async () => {
      events.push(["acknowledge"]);
      if (rejectAcknowledgement) throw new Error("实时会话与缓存不一致");
      return "existing-lock";
    },
    clearSafetyLock: id => { assert.equal(id, "existing-lock"); state.safetyLock = null; return true; },
    workflows: { refreshCollection: async () => events.push(["reload-collection"]) },
    syncWriteAccessUi: () => { events.push(["keep-locked"]); },
    setConnection: (...args) => { events.push(["connection", ...args]); },
    presentError: () => events.push(["error"]), updateActionState: () => {}, toast: () => {},
  });
  vm.runInContext(["inspect", "refreshAll", "refreshPocket"].map(functionSource).join("\n"), context);
  return { state, editor, events, click: () => vm.runInContext("refreshPocket()", context) };
}

test("pocket refresh remains outside the hidden editor and uses the same guarded recovery", () => {
  assert.ok(html.indexOf('id="pocket-refresh-button"') < html.indexOf('id="editor"'));
  assert.match(html, /aria-label="刷新洛托姆口袋"/);
  assert.match(source, /\$\("#pocket-refresh-button"\)\.disabled = state\.busy;/);
  assert.match(source, /\$\("#pocket-refresh-button"\)\.addEventListener\("click", \(\) => void refreshPocket\(\)\)/);
});

test("refresh connection errors preserve the safety lock and permit another attempt", async () => {
  const f = fixture({ disconnected: true });
  await f.click();
  assert.equal(f.editor.hidden, true);
  assert.equal(f.state.busy, false);
  assert.equal(f.state.safetyLock.lockId, "existing-lock");
  assert.equal(f.events.some(([event]) => event === "acknowledge"), false);
  await f.click();
  assert.equal(f.events.filter(([event]) => event === "inspect").length, 2);
  assert.equal(f.events.filter(([event]) => event === "error").length, 2);
});

test("waiting for a run gives guidance without an error toast or unlocking a pending write", async () => {
  const f = fixture({ disconnected: "NO_ACTIVE_RUN" });
  await f.click();
  assert.equal(f.editor.hidden, true);
  assert.equal(f.state.safetyLock.lockId, "existing-lock");
  assert.ok(f.events.some(([event, kind]) => event === "connection" && kind === "idle"));
  assert.ok(!f.events.some(([event]) => event === "error" || event === "acknowledge"));
});

test("a cached old adapter preserves exports and pending records but cannot enable writes or acknowledge", async () => {
  for (const adapterVersion of ["1.0.0", "1.0.1", null]) {
    const f = fixture({ adapterVersion });
    await f.click();
    assert.equal(f.editor.hidden, false);
    assert.equal(f.state.model.readOnly, true);
    assert.match(f.state.model.readOnlyReason, /chrome:\/\/extensions\/.*重新加载/);
    assert.equal(f.state.model.capabilities.nativeBackup, true);
    assert.equal(f.state.safetyLock.lockId, "existing-lock");
    assert.ok(f.events.some(([event]) => event === "backups"));
    assert.ok(!f.events.some(([event]) => event === "acknowledge"));
  }
});

test("a stale adapter on the title screen prompts an extension reload before starting a game", async () => {
  const f = fixture({ adapterVersion: "1.0.1", disconnected: "NO_ACTIVE_RUN" });
  await f.click();
  assert.ok(f.events.some(([event, , , text]) => event === "connection" && text.includes("重新加载")));
  assert.equal(f.editor.hidden, true);
  assert.equal(f.state.safetyLock.lockId, "existing-lock");
});

test("failed unlock retains the connected editor and export tools without clearing the lock", async () => {
  const f = fixture({ rejectAcknowledgement: true });
  await f.click();
  assert.equal(f.editor.hidden, false);
  assert.ok(f.state.model);
  assert.equal(f.state.preview, null);
  assert.equal(f.state.safetyLock.lockId, "existing-lock");
  assert.equal(f.state.busy, false);
  assert.ok(f.events.some(([event, kind]) => event === "connection" && kind === "warning"));
  assert.ok(!f.events.some(([event]) => event === "reload-collection"));
});

test("refresh unlocks only after acknowledgement and never runs while a save is busy", async () => {
  const f = fixture(); await f.click();
  assert.equal(f.state.safetyLock, null);
  assert.equal(f.events.filter(([event]) => event === "acknowledge").length, 1);
  assert.deepEqual(f.events.at(-1), ["reload-collection"]);
  const busy = fixture({ busy: true }); await busy.click();
  assert.equal(busy.events.length, 0);
  assert.equal(busy.state.safetyLock.lockId, "existing-lock");
});

test("pending guidance follows the locked record and only offers its matching export", () => {
  const nodes = {};
  const $ = selector => nodes[selector] ??= {};
  const state = { safetyLock: { txId: "pending-2", message: "通信中断" }, backups: [{ txId: "other" }], busy: false };
  const start = source.indexOf("function renderPendingWrite(");
  const render = vm.runInNewContext(source.slice(start, source.indexOf("\n}", start) + 2) + "\nrenderPendingWrite", { state, $, setText, english });
  render();
  assert.equal($("#pending-write").hidden, false);
  assert.equal($("#pending-export-button").hidden, true);
  assert.match($("#pending-reason").textContent, /通信中断.*pending-2/);
  state.backups.push({ txId: "pending-2", kind: "account" });
  render();
  assert.match($("#pending-guidance").textContent, /关闭原游戏标签页.*新标签页/);
  assert.equal($("#pending-export-button").hidden, false);
  assert.equal($("#pending-export-button").disabled, false);
  state.busy = true;
  state.backups[1].kind = "commit";
  render();
  assert.equal($("#pending-export-button").disabled, true);
  assert.match($("#pending-guidance").textContent, /缓存不一致/);
  state.safetyLock = null;
  render();
  assert.equal($("#pending-write").hidden, true);
});
