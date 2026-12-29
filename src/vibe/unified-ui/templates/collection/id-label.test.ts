import { describe, expect, it } from "vitest";

import { resourceIdLabel } from "./projection";

describe("resourceIdLabel", () => {
  const rows = [
    { row: { id: "s1", warehouseId: "w-1", warehouseName: "Main" } },
    { row: { id: "s2", productId: "p-1", product: "Laptop stand" } },
  ];

  it("names an id filter from the loaded rows", () => {
    expect(resourceIdLabel("warehouseId", "w-1", rows)).toBe("Main");
    expect(resourceIdLabel("filters.productId", "p-1", rows)).toBe(
      "Laptop stand",
    );
  });

  it("leaves unknown ids and non-id filters alone", () => {
    expect(resourceIdLabel("warehouseId", "w-2", rows)).toBeUndefined();
    expect(resourceIdLabel("status", "w-1", rows)).toBeUndefined();
  });

  it("uses the response selection on empty lists and ignores stale selections", () => {
    const response = {
      selectedWarehouseId: "w-1",
      selectedWarehouseName: "Main",
    };
    expect(resourceIdLabel("warehouseId", "w-1", [], response)).toBe("Main");
    expect(resourceIdLabel("warehouseId", "w-2", [], response)).toBeUndefined();
  });
});
