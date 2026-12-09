import { Router } from "express";
import type { OrderService } from "../services/orderService.js";

export function ordersRouter(service: OrderService): Router {
  const router = Router();

  router.get("/:orderId/status", (req, res) => {
    res.json(service.getStatus(req.params.orderId));
  });

  return router;
}
