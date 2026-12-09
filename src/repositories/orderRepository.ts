import { ORDER_STATUSES, type Order, type OrderStatus } from "../types.js";
import seed from "../data/orders.json" with { type: "json" };

export interface OrderRepository {
  findById(id: string): Order | null;
}

// TypeScript reads "status" in the JSON file as a plain string, not one of our
// six statuses. Rather than silence that with a cast, we check each record when
// the app starts, so a typo in the seed file stops startup with a clear message.
function isOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}

function toOrder(raw: (typeof seed)[number]): Order {
  if (!isOrderStatus(raw.status)) {
    throw new Error(`Seed order ${raw.id} has unknown status "${raw.status}"`);
  }
  return { ...raw, status: raw.status };
}

export class InMemoryOrderRepository implements OrderRepository {
  private readonly byId: Map<string, Order>;

  constructor(orders: Order[] = seed.map(toOrder)) {
    this.byId = new Map(orders.map((o) => [o.id, o]));
    if (this.byId.size !== orders.length) {
      throw new Error("Seed data has duplicate order IDs");
    }
  }

  findById(id: string): Order | null {
    return this.byId.get(id) ?? null;
  }
}
