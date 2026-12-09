import type { Product } from "../types.js";
import seed from "../data/products.json" with { type: "json" };

// The repository is the only code that knows WHERE data lives.
// Services ask "find product PRD-003" and get a Product or null back;
// they don't know if it came from a JSON file, Postgres or another API.
export interface ProductRepository {
  findById(id: string): Product | null;
}

export class InMemoryProductRepository implements ProductRepository {
  // A Map gives O(1) lookups by ID instead of scanning the array each time.
  private readonly byId: Map<string, Product>;

  constructor(products: Product[] = seed) {
    this.byId = new Map(products.map((p) => [p.id, p]));
    if (this.byId.size !== products.length) {
      throw new Error("Seed data has duplicate product IDs");
    }
  }

  findById(id: string): Product | null {
    return this.byId.get(id) ?? null;
  }
}
