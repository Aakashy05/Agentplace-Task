import { Router } from "express";
import type { OrderService } from "../services/orderService.js";
import { validateParams } from "../middleware/validate.js";
import { OrderParams } from "../schemas/ids.js";

export function ordersRouter(service: OrderService): Router {
  const router = Router();

  router.get("/:orderId/status", validateParams(OrderParams), (req, res) => {
    res.json(service.getStatus(req.params.orderId));
  });

  return router;
}
