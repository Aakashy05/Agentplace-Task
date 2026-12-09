import express, { type Request, type Response } from "express";
import { InMemoryProductRepository } from "./repositories/productRepository.js";
import { ProductService } from "./services/productService.js";
import { productsRouter } from "./routes/products.js";
import { InMemoryOrderRepository } from "./repositories/orderRepository.js";
import { OrderService } from "./services/orderService.js";
import { ordersRouter } from "./routes/orders.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { createAuthenticator, requireScope, type ClientKey } from "./middleware/auth.js";

export interface AppOptions {
  // Which API keys exist and what each may do. server.ts builds this from
  // environment variables; tests (Step 6) pass their own fake keys.
  apiKeys: ClientKey[];
}

// createApp builds the Express app but does not start listening.
// Keeping "build" and "listen" apart lets tests (Step 6) call the app
// directly with supertest, without opening a real network port.
export function createApp({ apiKeys }: AppOptions) {
  const app = express();

  // Wiring: build each layer and hand it to the one above.
  // This is the only place that knows which concrete classes are used.
  const productService = new ProductService(new InMemoryProductRepository());
  const orderService = new OrderService(new InMemoryOrderRepository());

  // Small hardening: don't advertise "X-Powered-By: Express" to callers.
  app.disable("x-powered-by");

  app.use((req, res, next) => {
    const start = performance.now();

    res.on("finish", () => {
      const duration = Math.round(performance.now() - start);

      console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`);
    });

    res.on("close", () => {
      if (!res.writableFinished) {
        const duration = Math.round(performance.now() - start);

        console.log(`${req.method} ${req.originalUrl} ABORTED ${duration}ms`);
      }
    });

    next();
  });
  // Health check: no auth, no data. Render pings this to know the app is up,
  // and you can hit it before testing the agent to wake a sleeping free instance.
  app.get("/health", (_req: Request, res: Response) => {
    res.json({ status: "ok", uptimeSeconds: Math.round(process.uptime()) });
  });

  // Everything under /v1 needs a valid key. /health above stays public.
  // Placed before the routers, so an unauthenticated caller can't even learn
  // which routes exist: /v1/anything without a key is 401, not 404.
  app.use("/v1", createAuthenticator(apiKeys));

  // Versioned paths (/v1) let us change the contract later without breaking the agent.
  // Each router declares the scope it needs, right where it's mounted.
  app.use("/v1/products", requireScope("stock:read"), productsRouter(productService));
  app.use("/v1/orders", ordersRouter(orderService));

  // Anything that matched no route above ends here. Even this "route not found"
  // uses the same error shape the agent will see everywhere else.
  app.use((req: Request, res: Response) => {
    res.status(404).json({
      error: {
        code: "ROUTE_NOT_FOUND",
        message: `No route for ${req.method} ${req.path}`,
      },
    });
  });

  // Error handler goes last: errors thrown anywhere above end up here.
  app.use(errorHandler);

  return app;
}
