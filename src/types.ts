// Domain types: the shape of our data, with no HTTP or storage details.
// Every layer imports from here, so a field rename is caught by the compiler everywhere.

export interface Product {
  id: string; // PRD-001 .. PRD-010
  name: string;
  quantity: number; // whole number, 0 or more
  updatedAt: string; // ISO 8601 date-time
}

export const ORDER_STATUSES = [
  "pending",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface Order {
  id: string; // ORD-1001 .. ORD-1010
  status: OrderStatus;
  carrier: string | null; // null until the order ships
  eta: string | null; // YYYY-MM-DD, null when not known
  updatedAt: string;
  restricted: boolean; // internal flag: held for fraud review (used in Step 4). Never sent to callers.
}

// What the API returns. Kept separate from the stored record on purpose:
// the response is a public contract, the record is an internal detail.
export interface StockView {
  productId: string;
  name: string;
  quantity: number;
  inStock: boolean;
  updatedAt: string;
}

export interface OrderStatusView {
  orderId: string;
  status: OrderStatus;
  carrier: string | null;
  eta: string | null;
  updatedAt: string;
}
