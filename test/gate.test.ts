import assert from "node:assert/strict";
import test from "node:test";
import { OWNER_SAYS, scriptedAgent } from "../src/agent.ts";
import { ApprovalGate, directTools } from "../src/gate.ts";
import { FakePayments } from "../src/payments.ts";

const gated = () => { const pay = new FakePayments(); const gate = new ApprovalGate(pay); scriptedAgent(OWNER_SAYS, gate.tools); return { pay, gate }; };

test("without approval, one misread sentence refunds everyone", () => {
  const pay = new FakePayments(); scriptedAgent(OWNER_SAYS, directTools(pay));
  assert.equal(pay.refundCount, 6); assert.equal(pay.refundTotal, 12000);
});
test("with approval, the same agent moves no money", () => {
  const { pay, gate } = gated(); assert.equal(gate.requests.length, 6); assert.equal(pay.refundTotal, 0);
});
test("a rejected refund is never paid and can't be approved later", () => {
  const { pay, gate } = gated(); gate.decide(1, false);
  assert.throws(() => gate.decide(1, true)); assert.equal(pay.refundTotal, 0);
});
test("one yes pays one refund, once", () => {
  const { pay, gate } = gated(); gate.decide(2, true);
  assert.equal(pay.refundCount, 1); assert.equal(pay.refundTotal, 2000); assert.throws(() => gate.decide(2, true));
});
test("asking twice makes one request", () => {
  const { gate } = gated(); scriptedAgent(OWNER_SAYS, gate.tools); assert.equal(gate.requests.length, 6);
});
