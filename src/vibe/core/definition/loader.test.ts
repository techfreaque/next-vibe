import { expect, it } from "bun:test";

import { getEndpoint } from "@/generated/endpoints/endpoint";

import { UserRole } from "../../identity/roles/enum";
import { loadRegisteredEndpoint } from "./loader";

it("resolves development-only definitions without changing their role restrictions", async () => {
  const alias = "agent-source-usage";
  expect(await getEndpoint(alias)).toBeNull();
  const endpoint = await loadRegisteredEndpoint(alias);
  expect(endpoint?.allowedRoles).toContain(UserRole.PRODUCTION_OFF);
});
