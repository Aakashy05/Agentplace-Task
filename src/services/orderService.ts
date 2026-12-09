import type { OrderRepository } from "../repositories/orderRepository.js";
import type { OrderStatusView } from "../types.js";
import { NotFoundError } from "../errors.js";

export class OrderService {
  constructor(private readonly orders: OrderRepository) {}

  getStatus(orderId: string): OrderStatusView {
    const order = this.orders.findById(orderId);

    if (!order) throw new NotFoundError(`No order with ID ${orderId}.`);

    return {
      orderId: order.id,
      status: order.status,
      carrier: order.carrier,
      eta: order.eta,
      updatedAt: order.updatedAt,
    };
  }
}
