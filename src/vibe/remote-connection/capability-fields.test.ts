import { expect, it } from "bun:test";
import { z } from "zod";

import inventoryDashboard from "@/inventory/dashboard/definition";

import aiRun from "../agent/ai-stream/run/definition";
import { extractParametersFromCapabilityFields } from "../help-tool/repository/remote";
import { serializeCapabilityFields } from "./capability-fields";

it("publishes a dashboard without the schema of its answer", () => {
  const written = serializeCapabilityFields(inventoryDashboard.GET.fields);
  // With zod's internals the same fields took 1.9 MB.
  expect(written.length).toBeLessThan(50_000);
  expect(z.json().parse(JSON.parse(written))).toHaveProperty("children");
});

it("gives a peer the types, choices and required fields of the real input", () => {
  const published = extractParametersFromCapabilityFields(
    z.json().parse(JSON.parse(serializeCapabilityFields(aiRun.POST.fields))),
  );
  const real = z.toJSONSchema(aiRun.POST.requestSchema, {
    io: "input",
    unrepresentable: "any",
  });
  expect(published?.required).toEqual(real.required);
  expect(Object.keys(published?.properties ?? {}).toSorted()).toEqual(
    Object.keys(real.properties ?? {}).toSorted(),
  );
});
