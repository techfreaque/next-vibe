import { asSchema } from "ai";
import { describe, expect, it } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { IMAGE_GEN_ALIAS } from "../../agent/media/image-generation/constants";
import { EXECUTE_TOOL_ALIAS } from "../../execute-tool/constants";
import { withoutBlankFieldAnnotations } from "./chat-arguments";
import {
  completeNamedTargetInput,
  loadTools,
  modelTargetIssues,
} from "./tools-loader";

describe("model argument annotations", () => {
  it("only removes blank annotations of a declared sibling", () => {
    const known = (): string[] => ["query", "query_note"];
    const sent = {
      query: "trains",
      query_note: "",
      query_comment: " ",
      other_comment: "",
      unknown: "",
    };
    expect(withoutBlankFieldAnnotations(known, sent)).toEqual({
      query: sent.query,
      query_note: "",
      other_comment: "",
      unknown: "",
    });
    const alone = { query_comment: "" };
    expect(withoutBlankFieldAnnotations(known, alone)).toBe(alone);
  });

  it("replays the image call in the dispatcher, native and discovered paths", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.CUSTOMER],
    };
    const context = {
      user,
      locale: defaultLocale,
      logger: createEndpointLogger(false, defaultLocale),
      toolExecutionContext: rootlessToolExecutionContext(),
    };
    const { tools } = await loadTools({
      ...context,
      requestedTools: [IMAGE_GEN_ALIAS],
      nativeToolAliases: [IMAGE_GEN_ALIAS],
      systemPrompt: "Offline regression fixture",
    });
    const native = tools?.[IMAGE_GEN_ALIAS];
    const wrapper = tools?.[EXECUTE_TOOL_ALIAS];
    if (!native || !wrapper) {
      expect.unreachable("Both image tool forms must be available");
      return;
    }

    const expected = {
      prompt: "A porcelain vase by a window",
      aspectRatio: "16:9",
    };
    const sent = { ...expected, aspectRatio_note: "", prompt_comment: " " };
    const wrap = (input: typeof expected): {
      toolName: typeof IMAGE_GEN_ALIAS;
      input: typeof expected;
    } => ({ toolName: IMAGE_GEN_ALIAS, input });
    const nativeSchema = asSchema(native.inputSchema);
    const wrappedSchema = asSchema(wrapper.inputSchema);
    expect(await nativeSchema.validate?.(sent)).toEqual({
      success: true,
      value: expected,
    });
    expect(await wrappedSchema.validate?.(wrap(sent))).toEqual({
      success: true,
      value: wrap(expected),
    });
    expect(
      await completeNamedTargetInput(IMAGE_GEN_ALIAS, sent, context),
    ).toEqual({ input: expected, issues: [] });
    expect(
      await modelTargetIssues(IMAGE_GEN_ALIAS, sent, user, "remote-dispatch"),
    ).toEqual([]);

    for (const bad of [
      { ...sent, aspectRatio_note: "Keep it square instead" },
      { ...sent, customSize: "" },
      { prompt: sent.prompt, aspectRatio_note: "" },
    ]) {
      expect(await nativeSchema.validate?.(bad)).toMatchObject({
        success: false,
      });
      expect(
        await wrappedSchema.validate?.({ toolName: IMAGE_GEN_ALIAS, input: bad }),
      ).toMatchObject({ success: false });
    }
  });
});
