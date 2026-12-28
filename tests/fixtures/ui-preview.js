// Standalone simulation. No game connection, Chrome API, uploads or file imports.
import { EDITOR_VERSION } from "../../src/shared/core.js";
const clone = value => structuredClone(value);
export function createDemo(params = new URLSearchParams()) {
  let inspectFailures = params.has("connection_error") ? 1 : 0;
  const model = {
    readOnly: false, readOnlyReason: "", persistenceInSync: true, hash: "preview-runtime", backendHash: "a".repeat(64),
    run: { slotId: 0, displaySlot: 1, name: "Demo", waveIndex: 62, turn: 1, mode: "经典模式", gameVersion: "1.12.3.3", seed: "synthetic-demo", phase: "CommandPhase", accountIdentity: "101:202" },
    money: 24000, pokeballs: [{ key: "0", value: 10 }, { key: "1", value: 5 }, { key: "2", value: 3 }, { key: "3", value: 1 }, { key: "4", value: 0 }],
    party: [{ id: 11, name: "Pikachu", level: 42, hp: 38, maxHp: 105, friendship: 100, pokerus: false, pauseEvolutions: false, ivs: [10, 20, 30, 15, 18, 22], ppUsed: [2, 4] },
      { id: 22, name: "Swampert", level: 43, hp: 62, maxHp: 141, friendship: 110, pokerus: false, pauseEvolutions: false, ivs: [18, 22, 24, 20, 19, 30], ppUsed: [3, 2] }],
    modifiers: [], capabilities: { nativeBackup: true },
    account: { eggCount: 3, maxEggs: 99, canAddLegendaryEggs: true, canEditCollection: true, voucherCounts: { 0: 12, 1: 3, 2: 1, 3: 0 } },
    rareEncounter: { armed: false, supported: true, message: "未启用；会在生成时读取实际地形，并只影响第一只野生宝可梦" },
  };
  if (params.has("readonly")) {
    model.readOnly = true; model.readOnlyReason = "模拟：当前游戏版本未验证，只读预览";
    model.account.canEditCollection = false; model.account.canAddLegendaryEggs = false;
  }
  const species = [
    [382, "盖欧卡", "Kyogre", false], [150, "超梦", "Mewtwo", false], [25, "皮卡丘", "Pikachu", true],
    [384, "烈空坐", "Rayquaza", true], [146, "火焰鸟", "Moltres", false],
  ].map(([id, name, alias, owned]) => ({
    id, name, alias, owned, legendary: id !== 25, shinies: [0, 1, 2], ownedShinies: owned ? [0] : [],
    forms: [{ index: 0, name: "基础形态", owned }], natures: Array.from({ length: 25 }, (_, index) => ({ index, owned: owned && index === 0 })),
    eggMoves: ["Freeze-Dry", "Origin Pulse", "Heal Block", "Steam Eruption"].map((name, index) => ({ index, name, rare: index === 3, owned: owned && index === 0 })),
    abilities: [{ index: 0, name: "Drizzle", owned }, { index: 2, name: "Hidden (sample)", owned: false }],
  }));
  const backups = [];
  const files = new Map();
  const verified = message => ({ ok: true, code: "VERIFIED", status: "verified", message });
  const failed = message => ({ ok: false, message });
  const saved = () => verified("模拟保存成功（未连接实际游戏）");
  const vouchers = ["普通券", "高级券", "豪华券", "金券"];

  function catalog() {
    return [
      { id: "SHINY_CHARM", name: "Shiny Charm", held: false, description: "Shiny odds ↑" },
      { id: "LEFTOVERS", name: "Leftovers", held: true, description: "HP ↑" },
    ].map(item => ({
      ...item,
      limits: (item.held ? model.party.map(p => p.id) : [null]).map(pokemonId => {
        const modifier = model.modifiers.find(m => m.itemId === item.id && m.pokemonId === pokemonId);
        const current = modifier?.stackCount ?? 0;
        return { pokemonId, currentStackCount: current, maxStackCount: 4, remaining: 4 - current,
          virtualStackCount: 0, modifierFingerprint: modifier?.fingerprint ?? null };
      }),
    }));
  }

  function applyRun(next, op) {
    const member = next.party.find(p => p.id === op.pokemonId);
    switch (op.type) {
      case "setMoney": next.money = op.value; break;
      case "renameRun": next.run.name = op.value; break;
      case "setBallCount": next.pokeballs.find(b => b.key === op.key).value = op.value; break;
      case "setFriendship": member.friendship = op.value; break;
      case "setPokerus": member.pokerus = op.value; break;
      case "setPauseEvolutions": member.pauseEvolutions = op.value; break;
      case "maxIvs": member.ivs.fill(31); break;
      case "healParty":
        for (const p of next.party) {
          if (op.hp) p.hp = p.maxHp;
          if (op.status) p.status = null;
          if (op.pp) p.ppUsed.fill(0);
        }
        break;
      case "setModifierStack":
        next.modifiers.find(m => m.fingerprint === op.fingerprint).stackCount = op.value;
        break;
      case "addModifier": {
        const item = catalog().find(row => row.id === op.itemId);
        if (!item || (item.held && !member)) return false;
        const fingerprint = item.id + "-" + op.pokemonId;
        let stack = next.modifiers.find(m => m.fingerprint === fingerprint);
        if (!stack) {
          stack = { itemId: item.id, name: item.name, className: item.id, fingerprint, stackCount: 0, maxStackCount: 4,
            editable: true, pokemonId: op.pokemonId, ownerName: member?.name };
          next.modifiers.push(stack);
        }
        if (stack.stackCount + op.count > 4) return false;
        stack.stackCount += op.count;
        break;
      }
      default: return false;
    }
    return true;
  }

  function changeAccount(operations, commit) {
    const diffs = [];
    const next = clone(model.account);
    const starters = clone(species);
    for (const op of operations) {
      if (op.type === "setVoucher") {
        const before = next.voucherCounts[op.key];
        if (before !== op.value) diffs.push({ label: vouchers[op.key], before, after: op.value });
        next.voucherCounts[op.key] = op.value;
      } else if (op.type === "unlockStarter") {
        const row = starters.find(item => item.id === op.speciesId);
        const shiny = { 0: "黄闪", 1: "蓝闪", 2: "红闪" }[op.shiny];
        if (!row.owned || (shiny && !row.ownedShinies.includes(+op.shiny))) {
          diffs.push({ label: row.name + " · 外观解锁", before: row.owned ? "已有收藏保留" : "未拥有", after: shiny || "普通" });
          row.owned = row.forms[0].owned = true;
          if (shiny) row.ownedShinies.push(+op.shiny);
        }
        for (const [field, label] of Object.entries({ natures: "性格", eggMoves: "蛋招式", abilities: "特性" })) {
          for (const index of op[field]) {
            const option = row[field].find(value => value.index === index);
            if (!option.owned) diffs.push({ label: row.name + " · " + label, before: "未解锁", after: option.name || "性格 #" + (index + 1) });
            option.owned = true;
          }
        }
      } else return failed("Unknown demo operation");
    }
    if (!commit) return { ok: true, operations, diffs };
    Object.assign(model.account, next);
    species.splice(0, species.length, ...starters);
    log("account", operations.length);
    return saved();
  }

  function log(kind, count, before) {
    const txId = crypto.randomUUID();
    // Use synthetic markers for the existing panel's undo eligibility check.
    // They are never exported or used to verify real data.
    if (before) {
      model.hash = txId;
      model.backendHash = txId.replaceAll("-", "").repeat(2);
    }
    backups.unshift({ kind, txId, before, createdAt: new Date().toISOString(), status: "verified",
      operationCount: count, gameVersion: model.run.gameVersion, slot: 0, run: clone(model.run),
      ...(before && { afterHash: model.hash, afterBackendHash: model.backendHash, beforeFullHash: before.backendHash }) });
    backups.splice(20);
  }

  return async function sendMessage(message) {
    if (model.readOnly && !["INSPECT", "LIST_BACKUPS", "EXPORT_NATIVE", "EXPORT_SYSTEM_NATIVE"].includes(message.type)) {
      return failed(model.readOnlyReason);
    }
    switch (message.type) {
      case "INSPECT":
        if (inspectFailures-- > 0) return failed("模拟连接失败：点击顶部刷新按钮重试，不会操作实际游戏。");
        return { ok: true, adapterVersion: EDITOR_VERSION, model: clone(model) };
      case "LIST_BACKUPS": return { ok: true, backups: clone(backups.map(({ before, ...record }) => record)) };
      case "COLLECTION_CATALOG": return { ok: true, species: clone(species), eggMovesAvailable: true, version: model.run.gameVersion };
      case "ITEM_CATALOG": return { ok: true, items: catalog() };
      case "COMMIT": {
        if (model.hash !== message.expectedHash) return failed("Refresh and preview again.");
        const next = clone(model);
        for (const op of message.operations) if (!applyRun(next, op)) return failed("Unknown demo operation or item limit exceeded");
        const before = clone(model);
        Object.assign(model, next);
        log("commit", message.operations.length, before);
        return saved();
      }
      case "UNDO": {
        const record = backups.find(row => row.txId === message.txId && row.kind === "commit");
        if (!record || record.rolledBackBy || record.afterHash !== model.hash) return failed("修改后游戏已继续变化，为防止覆盖新进度，不能一键撤销");
        const { account, rareEncounter } = model;
        Object.assign(model, record.before, { account, rareEncounter });
        record.rolledBackBy = message.clientRequestId;
        record.status = "rolled-back";
        return verified("已撤销模拟修改");
      }
      case "ACCOUNT_PREVIEW": case "ACCOUNT_COMMIT":
        return changeAccount(message.operations, message.type === "ACCOUNT_COMMIT");
      case "ADD_LEGENDARY_EGGS":
        if (model.account.eggCount + message.count > model.account.maxEggs) return failed("Egg limit exceeded");
        model.account.eggCount += message.count;
        log("account", 1);
        return { ...saved(), account: clone(model.account) };
      case "ARM_RARE_ENCOUNTER": case "CANCEL_RARE_ENCOUNTER":
        model.rareEncounter.armed = message.type === "ARM_RARE_ENCOUNTER";
        model.rareEncounter.message = model.rareEncounter.armed ? "正在等待下一次野生遭遇；训练家层不会消耗，刷新游戏页会取消" : "未启用";
        return { ok: true, rareEncounter: clone(model.rareEncounter) };
      case "EXPORT_NATIVE": case "EXPORT_SYSTEM_NATIVE":
        files.set(message.type, clone(message.type === "EXPORT_NATIVE" ? model : { ...model.account, species }));
        return { ok: true, message: "模拟备份已留在本页，刷新演示即清空。" };
      default: return failed("Unavailable in demo");
    }
  };
}
