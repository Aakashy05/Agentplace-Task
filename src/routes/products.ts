import { Router } from "express";
import type { ProductService } from "../services/productService.js";

// The route (controller) translates between HTTP and the service:
// read input from the request, call the service, turn the result into a response.
// It holds no business rules and writes no error responses: if the service
// throws, Express passes the error to errorHandler.
export function productsRouter(service: ProductService): Router {
  const router = Router();

  router.get("/:productId/stock", (req, res) => {
    res.json(service.getStock(req.params.productId));
  });

  return router;
}
