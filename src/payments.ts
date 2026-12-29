// A fake payment service. No real money, no network.
export type Booking = { id: string; name: string; amount: number; refunded: boolean };

export class FakePayments {
  readonly bookings: Booking[] = ["Asha", "Ravi", "Meera", "Kabir", "Nisha", "Dev"].map((name, i) => ({
    id: `bk_${i + 1}`, name, amount: 2000, refunded: false,
  }));

  find(id: string): Booking {
    const b = this.bookings.find((x) => x.id === id);
    if (!b) throw new Error(`No booking ${id}`);
    return b;
  }
  refund(id: string): void {
    const b = this.find(id);
    if (b.refunded) throw new Error(`${id} is already refunded`);
    b.refunded = true;
  }
  get refundCount() { return this.bookings.filter((b) => b.refunded).length; }
  get refundTotal() { return this.bookings.filter((b) => b.refunded).reduce((s, b) => s + b.amount, 0); }
}
