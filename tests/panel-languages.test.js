import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { english, panelLocale } from "../sidepanel/i18n.js";
import { collectionPage } from "../sidepanel/workflows.js";

test("panel uses browser language until the player chooses a supported language", () => {
  assert.equal(panelLocale(null, "zh-Hant-TW"), "zh-CN");
  assert.equal(panelLocale(null, "zh"), "zh-CN");
  assert.equal(panelLocale("bad", "ru"), "en");
  assert.equal(panelLocale("en", "zh-CN"), "en");
  assert.equal(panelLocale("zh-CN", "en-US"), "zh-CN");
});

test("English covers visible panel labels, accessibility text and recovery hints", async () => {
  const html = await readFile(new URL("../sidepanel/index.html", import.meta.url), "utf8");
  for (const match of html.matchAll(/>([^<>]+)<|(?:title|aria-label|placeholder)="([^"]+)"/g)) {
    const text = (match[1] ?? match[2]).trim();
    if (text === "切换为中文" || !/[一-龟]/.test(text)) continue;
    assert.doesNotMatch(english(text), /[一-龟]/, text);
  }
  assert.match(english("所有槽位共用，无法一键撤销。自动记录仅供排查。官网没有菜单导入入口。"), /across all slots.*No one-click undo.*no import menu/);
});

test("translated values preserve counts, slots, read-only messages and diagnostic references", () => {
  assert.equal(english("普通券"), "Regular");
  assert.equal(english("金钱必须在 0–9007199254740991 之间"), "Money must be within 0–9007199254740991.");
  assert.equal(english("游戏 1.12.3.3 · 存档 2 · 第 91 波 · 游戏版本 1.12.3.4 尚未验证"),
    "Game 1.12.3.3 · Slot 2 · Wave 91 · Game 1.12.3.4 is unverified.");
  assert.equal(english("缓存前 abc · 缓存后 xyz"), "Cache before abc · Cache after xyz");
  assert.equal(english("1 项"), "1 item");
  assert.equal(english("Moltres · 特性"), "Moltres · Abilities");
  assert.equal(english("未识别的诊断 TEST_1"), "未识别的诊断 TEST_1");
});

test("favorites match only current starter IDs, preserving exact lookup and ownership", () => {
  const rows = [{ id: 146, name: "火焰鸟", alias: "Moltres", owned: false }, { id: 14, name: "Kakuna", owned: true }];
  const favorites = new Set(["s-146", "i-14", "s-1000"]);
  for (const query of ["", "火焰", "molt", "#0146"]) {
    assert.deepEqual(collectionPage(rows, query, "favorites", 1, favorites).rows, [rows[0]]);
  }
  assert.equal(collectionPage(rows, "#14", "favorites", 1, favorites).count, 0);
  assert.equal(rows[0].owned, false);
});
