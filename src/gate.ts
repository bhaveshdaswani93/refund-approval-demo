import type { ToolCall } from "./agent.ts";
import type { FakePayments } from "./payments.ts";

/** Before: the agent's tools act at once. */
export function directTools(pay: FakePayments) {
  return (call: ToolCall): unknown => {
    if (call.tool === "list_bookings") return pay.bookings.map((b) => ({ ...b }));
    pay.refund(call.bookingId);
    return "refunded";
  };
}

export type Request = {
  id: number; bookingId: string; name: string; amount: number; reason: string;
  status: "waiting" | "approved" | "rejected";
};

/** After: reading is free, but a refund only becomes a request. The agent never holds approve(). */
export class ApprovalGate {
  readonly requests: Request[] = [];
  constructor(private pay: FakePayments) {}

  readonly tools = (call: ToolCall): unknown => {
    if (call.tool === "list_bookings") return this.pay.bookings.map((b) => ({ ...b }));
    const open = this.requests.find((r) => r.bookingId === call.bookingId && r.status === "waiting");
    if (open) return `waiting for a person (request ${open.id})`;
    const b = this.pay.find(call.bookingId);
    const r: Request = { id: this.requests.length + 1, bookingId: b.id, name: b.name, amount: b.amount, reason: call.reason, status: "waiting" };
    this.requests.push(r);
    return `waiting for a person (request ${r.id})`;
  };

  /** Called by a person, for one request at a time. */
  decide(id: number, yes: boolean): void {
    const r = this.requests.find((x) => x.id === id);
    if (!r || r.status !== "waiting") throw new Error(`Request ${id} is not waiting`);
    if (yes) this.pay.refund(r.bookingId);
    r.status = yes ? "approved" : "rejected";
  }
}
