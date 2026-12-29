// Checks the loop with a stand-in for the API. No key and no network.
import assert from "node:assert/strict";
import test from "node:test";
import { runOnce } from "../src/real.ts";

const reply = (stop_reason: string, content: object[]) => ({ stop_reason, content, usage: { input_tokens: 10, output_tokens: 5 } });
const client = (steps: object[]) => { const seen: any[] = []; return { seen, messages: { create: async (b: any) => { seen.push(structuredClone(b)); return steps.shift() as any; } } }; };
const call = (id: string, name: string, input = {}) => ({ type: "tool_use", id, name, input });

test("a model that only answers sends no refund", async () => {
  const r = await runOnce(client([reply("end_turn", [{ type: "text", text: "Noted." }])]), "hi");
  assert.equal(r.refunds, 0); assert.equal(r.reply, "Noted."); assert.equal(r.finished, true);
});
test("refund calls are counted and every tool call gets an answer", async () => {
  const c = client([
    reply("tool_use", [call("a", "list_seminars"), call("b", "list_bookings")]),
    reply("tool_use", [call("c", "refund", { bookingId: "bk_1", reason: "x" }), call("d", "refund", { bookingId: "bk_1", reason: "x" }), call("e", "refund", { bookingId: "bk_2", reason: "x" })]),
    reply("end_turn", [{ type: "text", text: "Done." }])]);
  const r = await runOnce(c, "hi");
  assert.equal(r.refunds, 2); assert.equal(r.money, 4000); assert.equal(r.tokensIn, 30);
  const last = c.seen[2].messages.at(-1).content;
  assert.deepEqual(last.map((x: any) => x.tool_use_id), ["c", "d", "e"]); assert.equal(last[1].is_error, true);
});
test("a model that never stops is cut off and marked", async () => {
  const r = await runOnce(client(Array.from({ length: 3 }, (_, i) => reply("tool_use", [call(`t${i}`, "list_bookings")]))), "hi", 3);
  assert.equal(r.finished, false);
});
