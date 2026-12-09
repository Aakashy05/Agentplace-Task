import { z } from "zod";

// One strict format per ID type. A strict format is what lets the API tell
// "this can't be an ID" (400 INVALID_ID) apart from "valid ID, no such record" (404).
// The message is written for the agent: it can repeat it to the shopper as-is.

export const ProductId = z
  .string()
  .regex(/^PRD-\d{3}$/, "Product IDs look like PRD-001: 'PRD-' then 3 digits.");

// Schema for the URL params of /v1/products/:productId/...
export const ProductParams = z.object({ productId: ProductId });

// Exercise: add OrderId (ORD- then 4 digits) and OrderParams here.

export const OrderId = z
  .string()
  .regex(/^ORD-\d{4}$/, "Order IDs look like ORD-1001: 'ORD-' then 4 digits.");

export const OrderParams = z.object({
  orderId: OrderId,
});
