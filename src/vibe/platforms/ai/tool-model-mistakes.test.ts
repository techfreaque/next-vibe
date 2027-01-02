/** The logged shapes of model calls that production refused, replayed. */

import { asSchema } from "ai";
import { describe, expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { WidgetData } from "next-vibe/core/utils/json";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { z } from "zod";

import {
  normalizeExecuteToolArgs,
  unwrapSelfToolEnvelope,
} from "../../agent/ai-stream/repository/tools/execute-tool-args";
import {
  CORTEX_EDIT_ALIAS,
  CORTEX_LIST_ALIAS,
  CORTEX_SEARCH_ALIAS,
} from "../../agent/cortex/constants";
import { MUSIC_GEN_ALIAS } from "../../agent/media/music-generation/constants";
import { THREAD_RENAME_ALIAS } from "../../agent/chat/threads/rename/constants";
import { FETCH_URL_ALIAS } from "../../agent/tools/fetch-url-content/constants";
import { WEB_SEARCH_ALIAS } from "../../agent/tools/web-search/constants";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { rawToolArgumentSchema } from "./tool-arguments";
import { toolInputToJsonSchema } from "./tool-json-schema";
import { loadTools } from "./tools-loader";

async function refusal(
  requestedTools: string[],
  toolName: string,
  args: Record<string, WidgetData>,
): Promise<string> {
  const user: JwtPrivatePayloadType = {
    isPublic: false,
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    roles: [UserRole.CUSTOMER],
  };
  const result = await loadTools({
    requestedTools,
    locale: defaultLocale,
    logger: createEndpointLogger(false, defaultLocale),
    systemPrompt: "offline fixture",
    toolExecutionContext: rootlessToolExecutionContext(),
    user,
  });
  const schema = asSchema(result.tools?.[toolName]?.inputSchema);
  const checked = await schema.validate?.(args);
  return checked && !checked.success ? checked.error.message : "";
}

describe("refused model calls", () => {
  it("names web-search when search words come with saveTo or an invented field", async () => {
    for (const extra of ["saveTo", "query_extra", "size"]) {
      const message = await refusal(
        [FETCH_URL_ALIAS, WEB_SEARCH_ALIAS],
        "execute-tool",
        {
          toolName: FETCH_URL_ALIAS,
          input: {
            query: "train times",
            [extra]: extra === "size" ? 50 : "/documents/data/",
          },
        },
      );
      expect(message).toContain(
        `set the outer toolName to ${WEB_SEARCH_ALIAS}`,
      );
    }
  });

  it("searches the files when cortex-list is sent search words", async () => {
    for (const input of [{ q: "invoice" }, { query: "invoice" }]) {
      expect(
        await refusal(
          [CORTEX_LIST_ALIAS, CORTEX_SEARCH_ALIAS],
          "execute-tool",
          { toolName: CORTEX_LIST_ALIAS, input },
        ),
      ).toBe("");
    }
  });

  it("takes a favorite written with a skill's fields", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "favorite-create",
        input: {
          skillId: "thea",
          name: "Thea",
          customVariantName: "Mine",
          modelId: "some-model",
          description: "A helper",
        },
      })["input"],
    ).toEqual({
      skillId: "thea",
      customVariantName: "Mine",
      modelSelection: {
        selectionType: "enums.selectionType.manual",
        manualModelId: "some-model",
      },
    });
  });

  it("drops an invented tool name beside a wrapped rename", async () => {
    expect(
      await refusal([THREAD_RENAME_ALIAS], "execute-tool", {
        input: {
          toolName: THREAD_RENAME_ALIAS,
          input: { title: "Trip", description: "Planning a trip" },
        },
        toolName2: THREAD_RENAME_ALIAS,
      }),
    ).toBe("");
  });

  it("runs a tool named with the dispatcher's name glued before it", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "execute-tool-fetch-url",
        input: { url: "https://example.com" },
      })["toolName"],
    ).toBe("fetch-url");
  });

  it("names cortex-write for a cortex-edit without find, in both call forms", async () => {
    const input = { path: "/documents/plan.md", replace: "New text" };
    expect(
      await refusal([CORTEX_EDIT_ALIAS], "execute-tool", {
        toolName: CORTEX_EDIT_ALIAS,
        input,
      }),
    ).toContain("call cortex-write with path and content");

    const validator = z.strictObject({
      path: z.string(),
      find: z.string(),
      replace: z.string(),
      replaceAll: z.boolean().optional(),
    });
    const native = rawToolArgumentSchema(
      toolInputToJsonSchema(validator),
      validator,
    ).safeParse(input);
    expect(native.error?.message).toContain(
      "call cortex-write with path and content",
    );
  });

  it("names the list an id comes from", async () => {
    expect(
      await refusal(["projects-project"], "execute-tool", {
        toolName: "projects-project",
        input: { count: 10 },
      }),
    ).toContain("input.projectId: take it from a projects result");
  });

  it("reads a misspelt own name around the fields, and no other name", () => {
    const input = { prompt: "Rain on a tin roof" };
    const fields = ["prompt", "model", "duration"];
    expect(
      unwrapSelfToolEnvelope(MUSIC_GEN_ALIAS, fields, {
        toolName: "music-generator",
        input,
      }),
    ).toEqual(input);
    const other = { toolName: "send-postcard", input };
    expect(unwrapSelfToolEnvelope(MUSIC_GEN_ALIAS, fields, other)).toEqual(
      other,
    );
  });
});
