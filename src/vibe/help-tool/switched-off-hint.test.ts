/**
 * T-250: a skill's tool list hid ai-run, tool-help showed a shorter list and
 * the model told the user the tool was missing. tool-help names a tool that
 * exists but is switched off, and says how to switch it on.
 */
import "server-only";

import { describe, expect, it } from "bun:test";

import { DEFAULT_SKILLS } from "../agent/skills/config";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "../core/execution-context";
import { defaultLocale } from "../core/i18n/core/config";
import type { JwtPrivatePayloadType } from "../identity/auth/types";
import { UserPermissionRole } from "../identity/roles/enum";
import { createEndpointLogger } from "../logger/server";
import { Platform } from "../platforms/platforms";
import { HelpRepository } from "./repository";

const user: JwtPrivatePayloadType = {
  id: "11111111-1111-4111-8111-111111111111",
  leadId: "22222222-2222-4222-8222-222222222222",
  isPublic: false,
  roles: [UserPermissionRole.CUSTOMER],
};

async function help(
  skillId: string,
  input: { toolName?: string; query?: string },
  runTools?: string[],
): Promise<{ hint: string; names: string[] }> {
  const result = await HelpRepository.getTools(
    { ...input, page: undefined, pageSize: undefined },
    user,
    defaultLocale,
    Platform.AI,
    createEndpointLogger(false, defaultLocale),
    {
      ...makeHeadlessContext(undefined, undefined, "UTC"),
      rootFolderId: DefaultFolderId.PRIVATE,
      skillId,
      ...(runTools && {
        availableToolsOverride: runTools.map((toolId) => ({
          toolId,
          requiresConfirmation: false,
        })),
      }),
    },
  );
  if (!result.success) {
    expect.unreachable(result.message);
  }
  return {
    hint: result.data.hint ?? "",
    names: (result.data.tools ?? []).map(({ name }) => name),
  };
}

describe("tool-help names tools the skill has switched off", () => {
  for (const skill of DEFAULT_SKILLS.filter(
    ({ availableTools }) => availableTools,
  )) {
    const has = skill.availableTools?.some(({ toolId }) => toolId === "ai-run");
    it(`${skill.id}: ai-run is ${has ? "listed" : "named as switched off"}`, async () => {
      const { hint, names } = await help(skill.id, { toolName: "ai-run" });
      if (has) {
        expect(names).toEqual(["ai-run"]);
        return;
      }
      expect(names).toEqual([]);
      expect(hint).toContain("switched off for this skill: ai-run.");
      expect(hint).toContain("Save & Use");
    });
  }

  it("a full list says how many more exist", async () => {
    const { hint } = await help("contract-reviewer", {});
    expect(hint).toMatch(/\d+ more tools exist but are switched off/);
  });

  it("an unknown name stays not found", async () => {
    const { hint } = await help("contract-reviewer", { toolName: "no-such-x" });
    expect(hint).toContain("not found");
  });

  it("never names a tool the role may not use", async () => {
    const { hint } = await help("contract-reviewer", {
      toolName: "coding-agent",
    });
    expect(hint).toContain("not found");
  });

  it("does not send the user to the skill when the run chose the tools", async () => {
    const { hint } = await help("coder", { toolName: "ai-run" }, [
      "web-search",
    ]);
    expect(hint).toContain("The caller of this run chose its tools");
    expect(hint).not.toContain("Save & Use");
  });
});
