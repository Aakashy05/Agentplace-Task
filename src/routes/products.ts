import { Router } from "express";
import type { ProductService } from "../services/productService.js";

// The route (controller) translates between HTTP and the service:
// read input from the request, call the service, turn the result into a response.
// It holds no business rules of its own.
export function productsRouter(service: ProductService): Router {
  const router = Router();

  router.get("/:productId/stock", (req, res) => {
    const { productId } = req.params;
    const stock = service.getStock(productId);

    if (!stock) {
      // Temporary: Step 3 moves this into the central error handler,
      // so every route reports "not found" the same way.
      res.status(404).json({
        error: { code: "NOT_FOUND", message: `No product with ID ${productId}.` },
      });
      return;
    }

    res.json(stock);
  });

  return router;
}
