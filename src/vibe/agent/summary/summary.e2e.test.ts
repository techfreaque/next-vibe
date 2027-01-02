import { atlasRequest } from "next-vibe/tooling/testing/e2e/atlas-request";
import { createTestSessionToken } from "next-vibe/tooling/testing/e2e/auth";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { describe, expect } from "vitest";
import { z } from "zod";

import providersDefinition from "../ai-providers/definition";
import accessDefinition from "../models/access/definition";
import definition from "./definition";

describe("AI workspace summary", () => {
  const e2e = useE2E("ai/admin-summary");
  e2e.it(
    "reports current catalog counts and aggregate activity without private conversation content",
    async ({ loginAs }) => {
      const admin = await resolveTestAdminUser();
      await loginAs(admin);
      const token = await createTestSessionToken(admin);
      expect(token.success).toBe(true);
      if (!token.success) {
        return;
      }
      const api = atlasRequest(token.data);
      const read = async <TData>(
        path: string,
        schema: z.ZodType<TData>,
      ): Promise<TData> => {
        const response = await api.get(`/api/${E2E_LOCALE}/vibe/agent/${path}`);
        expect(response.status).toBe(200);
        return z
          .object({ success: z.literal(true), data: schema })
          .parse(await response.json()).data;
      };
      const data = await read("summary", definition.GET.responseSchema);
      // The figures are those of the two pages they open.
      const access = await read(
        "models/access",
        accessDefinition.GET.responseSchema,
      );
      const providers = await read(
        "ai-providers",
        providersDefinition.GET.responseSchema,
      );
      expect(data.summary.kpis.find((k) => k.label === "models")?.value).toBe(
        access.models.filter((m) => m.providers.length > 0 && m.roles !== null)
          .length,
      );
      expect(
        data.summary.kpis.find((k) => k.label === "providers")?.value,
      ).toBe(
        providers.keys.filter((k) => k.state !== "missing").length +
          providers.servers.length,
      );
      expect(
        data.summary.kpis.find((k) => k.label === "conversations")?.value,
      ).toBeGreaterThanOrEqual(0);
      expect(data.summary.recent).toHaveLength(0);
    },
  );
});
