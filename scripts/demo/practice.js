import { buildOperations } from "../../src/shared/core.js";
import { createDemo } from "../../tests/fixtures/ui-preview.js";

// Each restart gets a new, isolated run. Only advance when the visitor clicks.
export async function* practice() {
  const send = createDemo();
  async function request(type, data) {
    const result = await send({ type, ...data });
    if (!result.ok) throw new Error(result.message);
    return result;
  }

  const { model } = await request("INSPECT");
  yield { step: "choose", model };
  const draft = {
    money: String(model.money),
    balls: Object.fromEntries(model.pokeballs.map(ball => [ball.key, String(ball.value)])),
    runName: model.run.name,
    heal: { hp: true, status: true, pp: true },
  };
  yield { step: "selected", model };
  const { operations } = buildOperations(draft, model);
  yield { step: "preview", model };

  await request("COMMIT", { operations, expectedHash: model.hash });
  const { backups: [record] } = await request("LIST_BACKUPS");
  yield { step: "saved", model: (await request("INSPECT")).model };

  await request("UNDO", { txId: record.txId, clientRequestId: crypto.randomUUID() });
  yield { step: "undone", model: (await request("INSPECT")).model };
}
