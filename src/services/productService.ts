import type { ProductRepository } from "../repositories/productRepository.js";
import type { StockView } from "../types.js";

// The service holds business rules. It knows nothing about HTTP:
// no req, no res, no status codes. That makes it easy to test and reuse.
export class ProductService {
  // The repository is passed in ("dependency injection"), not created here.
  // Tests can hand in a fake repository with exactly the products they need.
  constructor(private readonly products: ProductRepository) {}

  getStock(productId: string): StockView | null {
    const product = this.products.findById(productId);
    if (!product) return null; // Step 3 changes this to throw a NotFoundError

    // Shape the public response. inStock is derived, never stored,
    // so it can never disagree with quantity.
    return {
      productId: product.id,
      name: product.name,
      quantity: product.quantity,
      inStock: product.quantity > 0,
      updatedAt: product.updatedAt,
    };
  }
}
