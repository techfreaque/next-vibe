import { expect, it } from "bun:test";
import { z } from "zod";

import inventoryDashboard from "@/inventory/dashboard/definition";

import { serializeCapabilityFields } from "./capability-fields";

it("writes each nested schema of a dashboard once", () => {
  const { fields } = inventoryDashboard.GET;
  const written = serializeCapabilityFields(fields);
  // Written twice per level, the same fields took 1.9 MB.
  expect(written.length).toBeLessThan(200_000);
  expect(z.json().parse(JSON.parse(written))).toHaveProperty("children");
});
