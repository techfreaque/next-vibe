/** AGENTS.local.md: found, optional, stronger than AGENTS.md, and never handed on. */

import { afterAll, afterEach, describe, expect, it, spyOn } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { buildGeneratorContext } from "next-vibe/core/generators/shared/shared-inputs";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import type { SystemPromptServerParams } from "../../ai-stream/system-prompt/types";
import * as fixtureRun from "../../ai-stream/testing/fixture-run";
import { buildDefaultSkillGetResponse } from "../../skills/default-skill-response";
import { generator } from "../../skills/default-skills/vibe-coder/generator";
import { skillFragment } from "../../skills/system-prompt";
import * as projectRules from "../project-rules";
import { localProjectRulesFragment } from "../system-prompt";

const MARK = "Private rule: the deploy bell is a brass kettle.";
const SHARED = "Shared rule: use tabs.";
const base = mkdtempSync(join(tmpdir(), "vibe-project-rules-test-"));
const logger = createEndpointLogger(false, defaultLocale);
let count = 0;
let restore: (() => void)[] = [];

afterEach(() => {
  restore.forEach((undo) => undo());
  restore = [];
});
afterAll(async () => {
  await Bun.spawn(["find", base, "-depth", "-delete"]).exited;
});

function project(files: Record<string, string>): string {
  count += 1;
  const root = join(base, `project-${count}`);
  mkdirSync(join(root, ".git"), { recursive: true });
  mkdirSync(join(root, "src", "deep"), { recursive: true });
  for (const [name, content] of Object.entries(files)) {
    writeFileSync(join(root, name), content);
  }
  return root;
}

const admin: JwtPayloadType = {
  isPublic: false,
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.ADMIN],
};

function params(
  overrides: Partial<SystemPromptServerParams> = {},
): SystemPromptServerParams {
  return {
    user: admin,
    logger,
    locale: defaultLocale,
    rootFolderId: DefaultFolderId.PRIVATE,
    subFolderId: null,
    skillId: "vibe-coder",
    isIncognito: false,
    isExposedFolder: false,
    subAgentDepth: 0,
    toolExecutionContext: rootlessToolExecutionContext(),
    ...overrides,
  };
}

describe("project rules for coding agents", () => {
  it("reads the local file from any folder of the project", () => {
    const root = project({ "AGENTS.md": SHARED, "AGENTS.local.md": MARK });
    expect(projectRules.localProjectRules(root)).toContain(MARK);
    expect(projectRules.localProjectRules(join(root, "src", "deep"))).toContain(
      MARK,
    );
  });

  it("treats a missing or empty local file as normal", () => {
    expect(
      projectRules.localProjectRules(project({ "AGENTS.md": SHARED })),
    ).toBeNull();
    expect(
      projectRules.localProjectRules(project({ "AGENTS.local.md": "\n" })),
    ).toBeNull();
    expect(projectRules.missingProjectRules("claude", project({}))).toEqual([]);
  });

  it("puts the local rules last and says that they win", () => {
    const root = project({ "AGENTS.md": SHARED, "AGENTS.local.md": MARK });
    const [shared, local, ...rest] = projectRules.missingProjectRules(
      "claude",
      root,
    );
    expect(shared).toContain(SHARED);
    expect(local).toContain("They win over AGENTS.md");
    expect(local).toContain(MARK);
    expect(rest).toEqual([]);
  });

  it.each(["codex", "agy"] as const)(
    "gives %s only the file it does not read itself",
    (cli) => {
      const root = project({ "AGENTS.md": SHARED, "AGENTS.local.md": MARK });
      const rules = projectRules.missingProjectRules(cli, root);
      expect(rules).toHaveLength(1);
      expect(rules[0]).toContain(MARK);
      expect(rules[0]).not.toContain(SHARED);
    },
  );
});

describe("local rules in the vibe-coder chat", () => {
  function withLocalRules(): void {
    const rules = spyOn(projectRules, "localProjectRules").mockReturnValue(
      MARK,
    );
    restore.push(() => rules.mockRestore());
  }

  it("follow the skill for an admin, in every variant", async () => {
    withLocalRules();
    expect(await localProjectRulesFragment.build(params())).toBe(MARK);
    expect(
      await localProjectRulesFragment.build(
        params({ skillId: "vibe-coder__max" }),
      ),
    ).toBe(MARK);
    expect(localProjectRulesFragment.priority).toBeGreaterThan(
      skillFragment.priority,
    );
  });

  it("stay away from everyone and everything else", async () => {
    withLocalRules();
    const refused: Partial<SystemPromptServerParams>[] = [
      { skillId: null },
      { skillId: "thea" },
      { user: { ...admin, roles: [UserPermissionRole.CUSTOMER] } },
      { user: { isPublic: true, leadId: crypto.randomUUID(), roles: [] } },
      { isExposedFolder: true },
      { suppressSelfIdentity: true },
    ];
    for (const override of refused) {
      expect(
        await localProjectRulesFragment.build(params(override)),
      ).toBeNull();
    }
  });

  it("stay out of recorded provider requests, which are committed", async () => {
    withLocalRules();
    const recording = spyOn(fixtureRun, "isFixtureRun").mockResolvedValue(true);
    restore.push(() => recording.mockRestore());
    expect(await localProjectRulesFragment.build(params())).toBeNull();
  });
});

describe("the local file stays in the installation", () => {
  it("is not part of the generated AGENTS.md", async () => {
    const root = project({ "AGENTS.local.md": MARK });
    const context = await buildGeneratorContext({
      logger,
      force: true,
      apiDir: join(root, "src"),
    });
    const cwd = spyOn(process, "cwd").mockReturnValue(root);
    restore.push(() => cwd.mockRestore());
    const result = await generator.generate(context);
    expect(result.counts).toEqual({ files: 1 });
    expect(readFileSync(join(root, "AGENTS.md"), "utf8")).not.toContain(MARK);
  });

  it("is not part of the skill that pages and other users read", () => {
    const root = project({ "AGENTS.local.md": MARK });
    const cwd = spyOn(process, "cwd").mockReturnValue(root);
    restore.push(() => cwd.mockRestore());
    const skill = buildDefaultSkillGetResponse("vibe-coder", defaultLocale);
    expect(skill?.systemPrompt).toBeTruthy();
    expect(JSON.stringify(skill)).not.toContain(MARK);
  });

  it("is ignored by git and by the image build", () => {
    const repo = join(import.meta.dir, "../../../../..");
    for (const file of [".gitignore", ".dockerignore"]) {
      expect(readFileSync(join(repo, file), "utf8")).toMatch(
        /^\/?AGENTS\.local\.md$/m,
      );
    }
  });
});
