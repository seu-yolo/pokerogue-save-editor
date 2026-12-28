import test from "node:test";
import assert from "node:assert/strict";
import { practice } from "../scripts/demo/practice.js";
import { createDemo } from "./fixtures/ui-preview.js";

const inspect = async send => (await send({ type: "INSPECT" })).model;

test("demo save, account change and undo leave other tabs and vouchers alone", async () => {
  const send = createDemo();
  const before = await inspect(send);
  const operation = { type: "setMoney", value: 25000 };
  const change = { type: "COMMIT", operations: [operation], expectedHash: before.hash };
  assert.equal((await send(change)).status, "verified");
  assert.equal((await inspect(send)).money, 25000);
  assert.equal((await send(change)).ok, false);
  const { backups: [record] } = await send({ type: "LIST_BACKUPS" });
  const operations = [{ type: "setVoucher", key: "0", value: 22 }];
  const preview = await send({ type: "ACCOUNT_PREVIEW", operations });
  assert.deepEqual(preview.diffs, [{ label: "普通券", before: 12, after: 22 }]);
  assert.equal((await inspect(send)).account.voucherCounts[0], 12);
  await send({ type: "ACCOUNT_COMMIT", operations });
  const undo = { type: "UNDO", txId: record.txId, clientRequestId: crypto.randomUUID() };
  assert.equal((await send(undo)).status, "verified");
  assert.equal((await send(undo)).ok, false);
  const restored = await inspect(send);
  assert.equal(restored.money, before.money);
  assert.equal(restored.account.voucherCounts[0], 22);
  assert.deepEqual(await inspect(createDemo()), before);
});

test("unimplemented or read-only demo commands cannot claim a successful edit", async () => {
  for (const query of ["", "readonly"]) {
    const send = createDemo(new URLSearchParams(query));
    const before = await inspect(send);
    const operations = [{ type: "setMoney", value: 1 }, { type: "unknown" }];
    assert.equal((await send({ type: "COMMIT", expectedHash: before.hash, operations })).ok, false);
    assert.deepEqual(await inspect(send), before);
    assert.equal((await send({ type: "LIST_BACKUPS" })).backups.length, 0);
  }
});

test("simulated healing, item and egg changes are reflected on the next read", async () => {
  const send = createDemo();
  const before = await inspect(send);
  const operations = [{ type: "healParty", hp: true, pp: true }, { type: "addModifier", itemId: "SHINY_CHARM", pokemonId: null, count: 2 }];
  assert.ok((await send({ type: "COMMIT", operations, expectedHash: before.hash })).ok);
  await send({ type: "ADD_LEGENDARY_EGGS", count: 2 });
  const next = await inspect(send);
  assert.equal(next.account.eggCount, before.account.eggCount + 2);
  assert.equal(next.party[0].hp, next.party[0].maxHp);
  assert.equal(next.modifiers[0].stackCount, 2);
  assert.equal((await send({ type: "ITEM_CATALOG" })).items[0].limits[0].remaining, 2);
});

test("guided recovery leaves HP and PP untouched until save, then undo restores the sample", async () => {
  const lesson = practice();
  const next = async step => {
    const { value } = await lesson.next();
    assert.equal(value.step, step);
    return value.model;
  };
  const initial = structuredClone(await next("choose"));
  assert.deepEqual(await next("selected"), initial);
  assert.deepEqual(await next("preview"), initial);
  const saved = await next("saved");
  for (const member of saved.party) {
    assert.equal(member.hp, member.maxHp);
    assert.ok(member.ppUsed.every(used => used === 0));
  }
  assert.deepEqual((await practice().next()).value.model, initial);
  assert.deepEqual(await next("undone"), initial);
});
