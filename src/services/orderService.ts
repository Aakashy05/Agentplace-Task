import type { OrderRepository } from "../repositories/orderRepository.js";
import type { OrderStatusView } from "../types.js";

export class OrderService{
    constructor(private readonly orders: OrderRepository) {}

    getStatus(orderId : string): OrderStatusView | null {
        const order = this.orders.findById(orderId);

        if(!order) return null;

        return {
            orderId: order.id,
            status: order.status,
            carrier: order.carrier,
            eta: order.eta,
            updatedAt: order.updatedAt,
        };
    }
}
