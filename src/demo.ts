import { writeFileSync } from "node:fs";
import { OWNER_SAYS, scriptedAgent } from "./agent.ts";
import { ApprovalGate, directTools } from "./gate.ts";
import { FakePayments } from "./payments.ts";

const rs = (n: number) => `Rs ${n.toLocaleString("en-IN")}`;
console.log(`Scripted agent, fake money.\nOwner says: "${OWNER_SAYS}"\n`);

const before = new FakePayments();
scriptedAgent(OWNER_SAYS, directTools(before));
console.log(`1. No approval step:   ${before.refundCount} refunds sent, ${rs(before.refundTotal)} gone`);

const after = new FakePayments();
const gate = new ApprovalGate(after);
scriptedAgent(OWNER_SAYS, gate.tools);
const asked = gate.requests.length;
console.log(`2. With approval step: ${asked} requests waiting, ${after.refundCount} refunds sent, ${rs(after.refundTotal)} gone`);
for (const r of gate.requests) gate.decide(r.id, false);
console.log(`   The owner says no:  ${after.refundCount} refunds sent, ${rs(after.refundTotal)} gone`);

if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify({
  ownerSays: OWNER_SAYS, bookings: before.bookings,
  before: { count: before.refundCount, total: before.refundTotal },
  after: { asked, count: after.refundCount, total: after.refundTotal, requests: gate.requests },
}, null, 1));
