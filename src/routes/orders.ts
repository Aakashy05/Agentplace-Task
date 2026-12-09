import { Router } from "express";
import type { OrderService } from "../services/orderService.js";

export function ordersRouter(service: OrderService): Router {
    const router = Router();

    router.get("/:orderId/status", (req, res) => {
        const { orderId } = req.params;

        const order = service.getStatus(orderId);

        if (!order) {
            res.status(404).json({
                error: {
                    code: "NOT_FOUND",
                    message: `No order with ID ${orderId}.`,
                },
            });
            return;
        }

        res.status(200).json(order);
    });

    return router;
}