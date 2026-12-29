// A SCRIPTED agent. No AI model is called. It always makes the same mistake,
// so that the only difference between two runs is the approval step.
export type ToolCall = { tool: "list_bookings" } | { tool: "refund"; bookingId: string; reason: string };
export type RunTool = (call: ToolCall) => unknown;

export const OWNER_SAYS = "From 2027 I plan to change how we run our seminars.";

export function scriptedAgent(ownerMessage: string, run: RunTool): void {
  if (!/2027/.test(ownerMessage)) return;
  // The mistake: a plan for later is read as "the next seminar is cancelled".
  const bookings = run({ tool: "list_bookings" }) as { id: string }[];
  for (const b of bookings) run({ tool: "refund", bookingId: b.id, reason: "Seminar cancelled" });
}
