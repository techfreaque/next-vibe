import { expect, it } from "bun:test";

import { endpointsMeta } from "@/generated/endpoints/meta/en";

import { isCortexToolId } from "../constants";
import { cortexToolNames } from "./tool-names";

it("the editor locks exactly the tools the server blocks with memory off", async () => {
  const blocked = await cortexToolNames();
  expect(blocked.size).toBeGreaterThan(20);
  for (const { toolName } of endpointsMeta) {
    expect([toolName, isCortexToolId(toolName)]).toEqual([
      toolName,
      blocked.has(toolName),
    ]);
  }
});
