import assert from "node:assert/strict";
import test from "node:test";
import { collectionPage, voucherChanges } from "../sidepanel/workflows.js";

test("all starters are reachable across pages, including filtered and empty lists", () => {
  const species = Array.from({ length: 572 }, (_, i) => ({
    id: i + 1, name: `伙伴 ${i + 1}`, owned: i % 2 === 0, legendary: i % 17 === 0,
  }));
  for (const filter of ["all", "missing", "owned", "legendary"]) {
    const expected = species.filter(row => filter === "all" || (filter === "missing" ? !row.owned : row[filter]));
    const { pages, count } = collectionPage(species, "", filter);
    assert.equal(count, expected.length);
    const rows = Array.from({ length: pages }, (_, i) => collectionPage(species, "", filter, i + 1).rows).flat();
    assert.deepEqual(rows, expected);
    assert.equal(collectionPage(species, "", filter, pages + 1).page, pages);
  }
  assert.deepEqual(collectionPage(species, "#9999", "all", 2), { rows: [], page: 1, pages: 1, count: 0 });
});

test("collection search prioritizes IDs, accepts padded numbers and supports exact # lookup", () => {
  const species = [{ id: 146, name: "火焰鸟" }, { id: 14, name: "Kakuna" }, { id: 114, name: "蔓藤怪" }];
  const ids = term => collectionPage(species, term, "all").rows.map(row => row.id);
  assert.deepEqual(ids(" 0014 "), [14, 146, 114]);
  assert.deepEqual(ids("#14"), [14]);
  assert.deepEqual(ids("#0146"), [146]);
  assert.deepEqual(ids("火焰"), [146]);
  assert.deepEqual(ids("KaKU"), [14]);
  assert.equal(species[0].id, 146);
});

test("a single voucher edit leaves other voucher types out of the preview and commit", () => {
  const counts = { 0: 12, 1: 0, 2: 5, 3: 1 };
  const inputs = Object.entries(counts).map(([voucherKey, value]) => ({ dataset: { voucherKey }, value: String(value) }));
  assert.deepEqual(voucherChanges(inputs, counts), []);
  inputs[2].value = "0";
  assert.deepEqual(voucherChanges(inputs, counts), [{ type: "setVoucher", key: "2", value: 0 }]);
  inputs[0].value = "37";
  assert.deepEqual(voucherChanges(inputs, counts), [
    { type: "setVoucher", key: "0", value: 37 }, { type: "setVoucher", key: "2", value: 0 },
  ]);
});
