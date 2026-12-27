/**
 * Skill Tool Guardrails & Protected Cortex Files tests (T-169)
 *
 * Covers:
 * 1. Forbidden tools (blocked with typed FORBIDDEN error + rule reason)
 * 2. Forbidden argument patterns (field match, wildcard tool, allowed call passes)
 * 3. Required tool order (tool B blocked before tool A, allowed after tool A succeeds in turn)
 * 4. Verbatim fragments (altered text blocked, exact verbatim text passes)
 * 5. Protected Cortex files & folders (block mode, folder inheritance, confirm mode -> confirmation gate,
 *    confirmed re-execution bypasses confirm mode, AI cannot call cortex-protect)
 */

import "server-only";

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq, inArray } from "drizzle-orm";
import {
  makeHeadlessContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";

import { cortexChangeTargets } from "../../agent/cortex/_shared/change-targets";
import { cortexNodeRevisions, cortexNodes } from "../../agent/cortex/db";
import { CortexNodeType, CortexProtectionMode } from "../../agent/cortex/enum";
import { scopedTranslation as protectScopedT } from "../../agent/cortex/protect/i18n";
import { CortexProtectRepository } from "../../agent/cortex/protect/repository";
import { customSkills, type SkillToolGuardrails } from "../../agent/skills/db";
import { SkillCategory, SkillOwnershipType } from "../../agent/skills/enum";
import { defaultLocale } from "../../core/i18n/core/config";
import { ErrorResponseTypes } from "../../core/route/response.schema";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import { createEndpointLogger } from "../../logger/server";
import { scopedTranslation as aiTranslation } from "../../platforms/ai/i18n";
import { Platform } from "../../platforms/platforms";
import { CallbackMode } from "../constants";
import { ExecuteToolGuards } from "./guards";
import { orchestrateNonLocal } from "./orchestration";
import { evaluateSkillToolGuardrails } from "./skill-guardrails";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = aiTranslation.scopedT(defaultLocale);

describe("evaluateSkillToolGuardrails (pure rules)", () => {
  const guardrails: SkillToolGuardrails = {
    forbiddenTools: [
      {
        toolId: "cortex-delete",
        reason: "Never delete files in this workflow",
      },
    ],
    forbiddenArgPatterns: [
      {
        toolId: "cortex-write",
        field: "content",
        pattern: "DROP TABLE",
        caseInsensitive: true,
        reason: "SQL drops are forbidden",
      },
      {
        toolId: "*",
        pattern: "SECRET_TOKEN",
        reason: "Never leak secret tokens",
      },
    ],
    requiredOrder: [
      {
        toolId: "cortex-edit",
        mustFollow: "cortex-read",
        reason: "Read the file before editing",
      },
    ],
    verbatimFragments: [
      {
        label: "Canonical Definition",
        fragment: "RULE-01: Never paraphrase canonical definitions.",
        toolIds: ["cortex-write"],
      },
    ],
  };

  it("blocks forbidden tool with typed FORBIDDEN error naming tool and reason", () => {
    const result = evaluateSkillToolGuardrails({
      guardrails,
      toolName: "cortex-delete",
      input: { path: "/documents/a.md" },
      executedToolsInTurn: new Set(),
      t,
    });
    expect(result.kind).toBe("block");
    if (result.kind === "block") {
      expect(result.ruleType).toBe("forbidden_tool");
      expect(result.response.success).toBe(false);
      if (!result.response.success) {
        expect(result.response.errorType.errorKey).toBe(
          ErrorResponseTypes.FORBIDDEN.errorKey,
        );
        expect(result.response.message).toContain("cortex-delete");
        expect(result.response.message).toContain(
          "Never delete files in this workflow",
        );
      }
    }
  });

  it("blocks forbidden argument pattern and allows clean arguments", () => {
    const blocked = evaluateSkillToolGuardrails({
      guardrails,
      toolName: "cortex-write",
      input: {
        path: "/documents/a.md",
        content:
          "drop table users; RULE-01: Never paraphrase canonical definitions.",
      },
      executedToolsInTurn: new Set(),
      t,
    });
    expect(blocked.kind).toBe("block");
    if (blocked.kind === "block") {
      expect(blocked.ruleType).toBe("forbidden_arg_pattern");
      if (!blocked.response.success) {
        expect(blocked.response.message).toContain("DROP TABLE");
        expect(blocked.response.message).toContain("SQL drops are forbidden");
      }
    }

    const allowed = evaluateSkillToolGuardrails({
      guardrails,
      toolName: "cortex-write",
      input: {
        path: "/documents/a.md",
        content:
          "Safe content. RULE-01: Never paraphrase canonical definitions.",
      },
      executedToolsInTurn: new Set(),
      t,
    });
    expect(allowed.kind).toBe("allow");
  });

  it("enforces required tool order within the same turn", () => {
    const beforeRead = evaluateSkillToolGuardrails({
      guardrails,
      toolName: "cortex-edit",
      input: { path: "/documents/a.md", find: "x", replace: "y" },
      executedToolsInTurn: new Set(),
      t,
    });
    expect(beforeRead.kind).toBe("block");
    if (beforeRead.kind === "block") {
      expect(beforeRead.ruleType).toBe("required_order");
      if (!beforeRead.response.success) {
        expect(beforeRead.response.message).toContain("cortex-read");
      }
    }

    const afterRead = evaluateSkillToolGuardrails({
      guardrails,
      toolName: "cortex-edit",
      input: { path: "/documents/a.md", find: "x", replace: "y" },
      executedToolsInTurn: new Set(["cortex-read"]),
      t,
    });
    expect(afterRead.kind).toBe("allow");
  });

  it("enforces verbatim fragments unchanged in matching tool arguments", () => {
    const paraphrased = evaluateSkillToolGuardrails({
      guardrails,
      toolName: "cortex-write",
      input: {
        path: "/documents/a.md",
        content: "RULE-01: Do not reword canonical definitions.",
      },
      executedToolsInTurn: new Set(),
      t,
    });
    expect(paraphrased.kind).toBe("block");
    if (paraphrased.kind === "block") {
      expect(paraphrased.ruleType).toBe("verbatim_fragment");
      if (!paraphrased.response.success) {
        expect(paraphrased.response.message).toContain("Canonical Definition");
      }
    }
  });

  it("reads what a call changes, with the folder below a move or delete", async () => {
    const owner = { userId: "nobody", locale: defaultLocale };
    expect(
      await cortexChangeTargets(
        "cortex-move",
        { from: "/documents/rules/a.md", to: "/documents/archive/a.md" },
        owner,
      ),
    ).toEqual([
      { path: "/documents/rules/a.md", subtree: true },
      { path: "/documents/archive/a.md", subtree: true },
    ]);
    expect(
      await cortexChangeTargets(
        "cortex-write",
        { path: "/documents/rules/a.md" },
        owner,
      ),
    ).toEqual([{ path: "/documents/rules/a.md", subtree: false }]);
  });
});

describe("ExecuteToolGuards.preflight + protected Cortex files (integration)", () => {
  let testUser: JwtPrivatePayloadType;
  let skillSlug = "";
  const createdPaths = [
    "/documents/guardrail-test-1220",
    "/documents/guardrail-test-1220/locked-folder",
    "/documents/guardrail-test-1220/confirm-file.md",
  ];

  beforeAll(async () => {
    const [existingUser] = await db
      .select({ id: users.id })
      .from(users)
      .limit(1);
    if (!existingUser) {
      throw new Error("No user found in DB for guardrail integration test");
    }
    testUser = {
      id: existingUser.id,
      leadId: existingUser.id,
      isPublic: false,
      roles: [UserPermissionRole.CUSTOMER],
    };

    skillSlug = `guardrail-test-${Date.now()}`;
    await db.insert(customSkills).values({
      userId: testUser.id,
      slug: skillSlug,
      name: "Guardrail Test Skill",
      description: "Test skill with platform-enforced guardrails",
      tagline: "Strict rules",
      icon: "shield",
      category: SkillCategory.ASSISTANT,
      ownershipType: SkillOwnershipType.USER,
      toolGuardrails: {
        forbiddenTools: [
          { toolId: "cortex-delete", reason: "No deletions allowed" },
        ],
        requiredOrder: [{ toolId: "cortex-edit", mustFollow: "cortex-read" }],
        protectedPaths: [
          {
            pathPrefix: "/documents/skill-locked",
            mode: "block",
            reason: "Skill protects this folder",
          },
        ],
      },
    });

    // Only what exists can be protected.
    await db.insert(cortexNodes).values([
      {
        userId: testUser.id,
        path: "/documents/guardrail-test-1220/locked-folder",
        nodeType: CortexNodeType.DIR,
      },
      {
        userId: testUser.id,
        path: "/documents/guardrail-test-1220/confirm-file.md",
        nodeType: CortexNodeType.FILE,
        content: "original",
        size: 8,
      },
    ]);
    const { t: protectT } = protectScopedT.scopedT(defaultLocale);
    await CortexProtectRepository.setProtection({
      user: testUser,
      toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
      locale: defaultLocale,
      path: "/documents/guardrail-test-1220/locked-folder",
      protectionMode: CortexProtectionMode.BLOCK,
      platform: Platform.NEXT_API,
      logger,
      t: protectT,
    });
    await CortexProtectRepository.setProtection({
      user: testUser,
      toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
      locale: defaultLocale,
      path: "/documents/guardrail-test-1220/confirm-file.md",
      protectionMode: CortexProtectionMode.CONFIRM,
      platform: Platform.NEXT_API,
      logger,
      t: protectT,
    });
  });

  afterAll(async () => {
    if (skillSlug) {
      await db.delete(customSkills).where(eq(customSkills.slug, skillSlug));
    }
    if (testUser) {
      await db
        .delete(cortexNodeRevisions)
        .where(
          and(
            eq(cortexNodeRevisions.userId, testUser.id),
            inArray(cortexNodeRevisions.path, createdPaths),
          ),
        );
      await db
        .delete(cortexNodes)
        .where(
          and(
            eq(cortexNodes.userId, testUser.id),
            inArray(cortexNodes.path, createdPaths),
          ),
        );
    }
  });

  function makeLiveContext(
    overrides?: Partial<ToolExecutionContext>,
  ): ToolExecutionContext {
    return {
      ...makeHeadlessContext(undefined, undefined, "UTC"),
      headless: false,
      skillId: skillSlug,
      ...overrides,
    };
  }

  it("blocks AI from loosening Cortex protection via cortex-protect", async () => {
    const { t: protectT } = protectScopedT.scopedT(defaultLocale);
    const res = await CortexProtectRepository.setProtection({
      user: testUser,
      toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
      locale: defaultLocale,
      path: "/documents/guardrail-test-1220/locked-folder",
      protectionMode: CortexProtectionMode.NONE,
      platform: Platform.AI,
      logger,
      t: protectT,
    });
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.errorType.errorKey).toBe(
        ErrorResponseTypes.FORBIDDEN.errorKey,
      );
    }
  });

  it("blocks cortex-write inside a BLOCK-protected folder (inheritance) and skill protected path", async () => {
    const ctx = makeLiveContext();
    const blockedByFolder = await ExecuteToolGuards.preflight({
      ctx: {
        toolName: "cortex-write",
        user: testUser,
        locale: defaultLocale,
        logger,
        t,
        toolExecutionContext: ctx,
        platform: Platform.AI,
      },
      callbackMode: null,
      instanceId: undefined,
      input: {
        path: "/documents/guardrail-test-1220/locked-folder/nested/def.md",
        content: "overwrite attempt",
      },
    });
    expect(blockedByFolder?.success).toBe(false);
    if (blockedByFolder && !blockedByFolder.success) {
      expect(blockedByFolder.errorType.errorKey).toBe(
        ErrorResponseTypes.FORBIDDEN.errorKey,
      );
      expect(blockedByFolder.message).toContain(
        "/documents/guardrail-test-1220/locked-folder",
      );
    }

    const blockedBySkill = await ExecuteToolGuards.preflight({
      ctx: {
        toolName: "cortex-write",
        user: testUser,
        locale: defaultLocale,
        logger,
        t,
        toolExecutionContext: ctx,
        platform: Platform.AI,
      },
      callbackMode: null,
      instanceId: undefined,
      input: {
        path: "/documents/skill-locked/rules.md",
        content: "overwrite attempt",
      },
    });
    expect(blockedBySkill?.success).toBe(false);
    if (blockedBySkill && !blockedBySkill.success) {
      expect(blockedBySkill.message).toContain("Skill protects this folder");
    }
  });

  it("cannot bypass a BLOCK rule using callbackMode=approve", async () => {
    const ctx = makeLiveContext();
    const res = await orchestrateNonLocal({
      ctx: {
        toolName: "cortex-delete",
        resolvedModelId: null,
        user: testUser,
        locale: defaultLocale,
        logger,
        t,
        toolExecutionContext: ctx,
        platform: Platform.AI,
      },
      data: {
        toolName: "cortex-delete",
        input: { path: "/documents/anything.md" },
        callbackMode: CallbackMode.APPROVE,
      },
      input: { path: "/documents/anything.md" },
      instanceId: undefined,
      callbackMode: CallbackMode.APPROVE,
      user: testUser,
      logger,
      toolName: "cortex-delete",
    });
    expect(res?.success).toBe(false);
    if (res && !res.success) {
      expect(res.errorType.errorKey).toBe(
        ErrorResponseTypes.FORBIDDEN.errorKey,
      );
    }
  });

  it("parks CONFIRM-protected file edits for user confirmation and allows confirmed re-execution", async () => {
    const ctx = makeLiveContext({
      executedToolsInTurn: new Set(["cortex-read"]),
    });
    const parked = await ExecuteToolGuards.preflight({
      ctx: {
        toolName: "cortex-write",
        user: testUser,
        locale: defaultLocale,
        logger,
        t,
        toolExecutionContext: ctx,
        platform: Platform.AI,
      },
      callbackMode: null,
      instanceId: undefined,
      input: {
        path: "/documents/guardrail-test-1220/confirm-file.md",
        content: "proposed edit",
      },
    });
    expect(parked?.success).toBe(true);
    if (parked && parked.success) {
      expect(parked.data).toEqual({
        status: "waiting_for_confirmation",
        toolName: "cortex-write",
      });
    }
    expect(ctx.stepHasToolsAwaitingConfirmation).toBe(true);

    // Once user confirms in chat, isConfirmedReExecution=true allows it to proceed
    const confirmedCtx = makeLiveContext({
      isConfirmedReExecution: true,
      executedToolsInTurn: new Set(["cortex-read"]),
    });
    const allowed = await ExecuteToolGuards.preflight({
      ctx: {
        toolName: "cortex-write",
        user: testUser,
        locale: defaultLocale,
        logger,
        t,
        toolExecutionContext: confirmedCtx,
        platform: Platform.AI,
      },
      callbackMode: null,
      instanceId: undefined,
      input: {
        path: "/documents/guardrail-test-1220/confirm-file.md",
        content: "approved edit",
      },
    });
    expect(allowed).toBeNull();
  });
});
