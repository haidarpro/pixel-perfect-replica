import { describe, it, expect } from "vitest";
import { allowedQuantity } from "@/lib/shopify";
describe("Jersey purchase rules", () => {
  it("prevents purchasing sold-out products", () => {
    expect(allowedQuantity({ availableForSale: false, quantityAvailable: 0 }, [], 1)).toBe(0);
  });
  it("limits unique vintage units to one", () => {
    expect(
      allowedQuantity({ availableForSale: true, quantityAvailable: 8 }, ["unique-vintage"], 3),
    ).toBe(1);
  });
  it("does not exceed actual available inventory", () => {
    expect(allowedQuantity({ availableForSale: true, quantityAvailable: 2 }, [], 4)).toBe(2);
  });
});
