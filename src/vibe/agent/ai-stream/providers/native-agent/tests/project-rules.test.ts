/** AGENTS.local.md: found, optional, stronger than AGENTS.md, and never handed on. */

import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, afterEach, describe, expect, it, spyOn } from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { buildGeneratorContext } from "next-vibe/core/generators/shared/shared-inputs";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { generator } from "../../../../skills/default-skills/vibe-coder/generator";
import { CORTEX_EXEC_ALIAS } from "../../../../cortex/constants";
import * as machines from "../../../../cortex/mounts/machines";
import { getBuiltInSkillPrompts } from "../../../../skills/prompts";
import { skillFragment } from "../../../../skills/system-prompt";
import type { SystemPromptServerParams } from "../../../system-prompt/types";
import * as fixtureRun from "../../../testing/fixture-run";
import type { NativeSandboxMode } from "../options/schema";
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

describe("a turn with a project folder", () => {
  function inFolder(
    path: string,
    sandbox: NativeSandboxMode,
    overrides: Partial<SystemPromptServerParams> = {},
  ): Promise<string | null> {
    const machine = spyOn(machines, "localMachinePath").mockResolvedValue(
      "/ssh/my-computer",
    );
    restore.push(() => machine.mockRestore());
    return Promise.resolve(
      localProjectRulesFragment.build(
        params({
          skillId: "thea",
          toolExecutionContext: {
            ...rootlessToolExecutionContext(),
            projectFolder: { path, sandbox },
          },
          ...overrides,
        }),
      ),
    );
  }

  it("reads where it is, what it may do and the rules of that project", async () => {
    const root = project({ "AGENTS.md": SHARED, "AGENTS.local.md": MARK });
    const prompt = await inFolder(join(root, "src"), "workspace-write");
    expect(prompt).toContain(`You work in \`${root}/src\``);
    expect(prompt).toContain(`/ssh/my-computer${root}/src/`);
    expect(prompt).toContain("have no network");
    expect(prompt).toContain(SHARED);
    expect(prompt?.trimEnd().endsWith(MARK)).toBe(true);
    expect(await inFolder(root, "danger-full-access")).not.toContain(
      "have no network",
    );
  });

  it("gets the rules of that project, not of the installation", async () => {
    const root = project({ "AGENTS.md": SHARED });
    const prompt = await inFolder(root, "read-only", { skillId: "vibe-coder" });
    expect(prompt).toContain(SHARED);
    expect(prompt).not.toContain(projectRules.LOCAL_RULES_FILE);
  });

  it("does not read AGENTS.md twice in the project of its own skill", async () => {
    const prompt = await inFolder(process.cwd(), "read-only", {
      skillId: "vibe-coder",
    });
    expect(prompt).toContain("## Project folder");
    expect(prompt).not.toContain("## Project rules");
  });

  it("keeps the rules to itself where others read along", async () => {
    const root = project({ "AGENTS.md": SHARED, "AGENTS.local.md": MARK });
    const prompt = await inFolder(root, "read-only", { isExposedFolder: true });
    expect(prompt).toContain("## Project folder");
    expect(prompt).not.toContain(MARK);
  });
});

describe("a CLI turn with a project folder", () => {
  const cliTurn = (
    path: string,
    sandbox: NativeSandboxMode | null,
    skillId = "thea",
  ): ReturnType<typeof localProjectRulesFragment.build> =>
    localProjectRulesFragment.build(
      params({
        skillId,
        bringsOwnTools: true,
        toolExecutionContext: {
          ...rootlessToolExecutionContext(),
          projectFolder: sandbox ? { path, sandbox } : undefined,
        },
      }),
    );

  it("reads nothing new with full access: its CLI has the folder and the rules", async () => {
    const root = project({ "AGENTS.md": SHARED, "AGENTS.local.md": MARK });
    expect(await cliTurn(root, "danger-full-access")).toBeNull();
    expect(await cliTurn(root, "danger-full-access", "vibe-coder")).toBe(
      await cliTurn(root, null, "vibe-coder"),
    );
  });

  it("reads that the vibe tools keep to the folder, and no rules twice", async () => {
    const root = project({ "AGENTS.md": SHARED, "AGENTS.local.md": MARK });
    const prompt = await cliTurn(root, "read-only");
    expect(prompt).toContain(`keep to \`${root}\``);
    expect(prompt).not.toContain(CORTEX_EXEC_ALIAS);
    expect(prompt).not.toContain(SHARED);
    expect(prompt).not.toContain(MARK);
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
    const prompts = getBuiltInSkillPrompts("vibe-coder");
    expect(prompts?.systemPrompt).toBeTruthy();
    expect(JSON.stringify(prompts)).not.toContain(MARK);
  });

  it("is ignored by git and by the image build", () => {
    const repo = join(import.meta.dir, "../../../../../../..");
    for (const file of [".gitignore", ".dockerignore"]) {
      expect(readFileSync(join(repo, file), "utf8")).toMatch(
        /^\/?AGENTS\.local\.md$/m,
      );
    }
  });
});
