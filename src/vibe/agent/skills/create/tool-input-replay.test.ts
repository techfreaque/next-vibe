import { asSchema } from "ai";
import { expect, mock, test } from "bun:test";
import { eq } from "drizzle-orm";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import { UserRole } from "next-vibe/identity/roles/enum";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import { createToolFromEndpoint } from "next-vibe/platforms/ai/tools-loader";
import { Platform } from "next-vibe/platforms/platforms";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import skill from "../[id]/definition";
import { ModelSelectionType, SkillCategory } from "../enum";
import createSkill from "./definition";

const ignoreLog = (): void => undefined;
const logger: EndpointLogger = {
  debug: ignoreLog,
  error: ignoreLog,
  info: ignoreLog,
  isDebugEnabled: false,
  vibe: ignoreLog,
  warn: ignoreLog,
};

const context = {
  user: {
    isPublic: false,
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    roles: [UserRole.ADMIN],
  },
  locale: "en-GLOBAL",
  logger,
  toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
  requiresConfirmation: false,
} satisfies Parameters<typeof createToolFromEndpoint>[1];

const createInput = asSchema(
  createToolFromEndpoint(createSkill.POST, context).inputSchema,
);
const updateInput = asSchema(
  createToolFromEndpoint(skill.PATCH, context).inputSchema,
);
const cookingHelper = {
  name: "Cooking Helper",
  tagline: "Dinner with what you have",
  description: "Suggests meals using the ingredients you already have.",
};
const codeReviewer = {
  id: "code-reviewer",
  tagline: "Find bugs before release",
};
const conversation = {
  id: "conversation",
  displayName: "Conversation practice",
  isDefault: true,
  modelSelection: { selectionType: ModelSelectionType.FILTERS },
};

test("a cooking helper needs only card text; model and permission defaults are explicit", async () => {
  const advertised = await createInput.jsonSchema;
  expect(advertised.required?.toSorted()).toEqual([
    "description",
    "name",
    "tagline",
  ]);
  const category = advertised.properties?.["category"];
  expect(typeof category === "object" && category.default).toBe(
    SkillCategory.ASSISTANT,
  );
  expect(typeof category === "object" && category.enum).toContain(
    SkillCategory.ASSISTANT,
  );
  expect(await createInput.validate?.(cookingHelper)).toMatchObject({
    success: true,
  });
  expect(createSkill.POST.requestSchema.parse(cookingHelper)).toMatchObject({
    icon: "sparkles",
    category: SkillCategory.ASSISTANT,
    isPublic: false,
    systemPrompt: null,
  });
});

test("code-reviewer update needs its ID and accepts only the edited fields", async () => {
  const advertised = await updateInput.jsonSchema;
  expect(advertised.required).toEqual(["id"]);
  expect(await updateInput.validate?.(codeReviewer)).toMatchObject({
    success: true,
  });
  expect(
    skill.PATCH.requestSchema.parse({ tagline: codeReviewer.tagline }),
  ).toEqual({
    tagline: codeReviewer.tagline,
  });
  expect(skill.PATCH.requestSchema.parse({ systemPrompt: null })).toEqual({
    systemPrompt: null,
  });
});

test("replay invalid field shapes using synthetic examples", async () => {
  const cases = [
    {
      schema: createInput,
      input: { ...cookingHelper, description: "Cook" },
      path: "description",
      includes: "10",
    },
    {
      schema: updateInput,
      input: { tagline: codeReviewer.tagline },
      path: "id",
      includes: "string",
    },
    {
      schema: updateInput,
      input: {
        id: "language-tutor",
        variants: [
          { ...conversation, modelSelection: { selectionType: "automatic" } },
        ],
      },
      path: "selectionType",
      includes: ModelSelectionType.FILTERS,
    },
    {
      schema: createInput,
      input: { ...cookingHelper, availableTools: "search, calendar" },
      path: "availableTools",
      includes: "object",
    },
  ];
  for (const { schema, input, path, includes } of cases) {
    const result = await schema.validate?.(input);
    expect(result?.success).toBe(false);
    if (result?.success === false) {
      expect(result.error.message).toContain(path);
      expect(result.error.message).toContain(includes);
    }
  }
});

test("a language tutor accepts arrays and their JSON encoding without inventing tool IDs", async () => {
  const tutor = {
    id: "language-tutor",
    variants: [conversation],
    availableTools: [{ toolId: "web-search" }],
    pinnedTools: [],
  };
  expect(await updateInput.validate?.(tutor)).toMatchObject({ success: true });
  expect(
    await updateInput.validate?.({
      id: tutor.id,
      variants: JSON.stringify(tutor.variants),
      availableTools: JSON.stringify(tutor.availableTools),
      pinnedTools: "[]",
    }),
  ).toMatchObject({ success: true });

  expect(skill.PATCH.requestSchema.parse(tutor)).toEqual({
    variants: [conversation],
    availableTools: [{ toolId: "web-search", requiresConfirmation: false }],
    pinnedTools: [],
  });
});

void mock.module("../../cortex/embeddings/sync-virtual", () => ({
  syncVirtualNodeToEmbedding: async (): Promise<void> => undefined,
}));

test("the skill routes store a partial variant edit and return one correction for a missing default", async () => {
  const { user, locale, toolExecutionContext } = context;
  await db.insert(users).values({
    id: user.id,
    email: `skill-contract-${user.id}@example.com`,
    password: "disabled-test-login",
    privateName: "Skill contract test",
    publicName: "Skill contract test",
    locale,
  });

  try {
    const created = await sendTestRequest({
      endpoint: createSkill.POST,
      user,
      toolExecutionContext,
      platform: Platform.AI,
      data: createSkill.POST.requestSchema.parse({
        name: "Language Tutor",
        tagline: "Practice conversations",
        description: "Helps you gain confidence speaking another language.",
        systemPrompt: "Ask which language the student wants to practice.",
      }),
    });
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    const urlPathParams = { id: created.data.id };
    const empty = await sendTestRequest({
      endpoint: skill.PATCH,
      user,
      toolExecutionContext,
      platform: Platform.AI,
      urlPathParams,
      data: {},
    });
    expect(empty.success).toBe(false);
    expect(String(empty.message)).toBe(
      "Send at least one editable field, such as name, tagline, or variants.",
    );
    const rejected = await sendTestRequest({
      endpoint: skill.PATCH,
      user,
      toolExecutionContext,
      platform: Platform.AI,
      urlPathParams,
      data: { variants: [{ ...conversation, isDefault: false }] },
    });
    expect(rejected.success).toBe(false);
    expect(String(rejected.message)).toBe(
      "variants: Set isDefault to true on exactly one variant.",
    );

    const updated = await sendTestRequest({
      endpoint: skill.PATCH,
      user,
      toolExecutionContext,
      platform: Platform.AI,
      urlPathParams,
      data: { variants: [conversation], availableTools: [] },
    });
    expect(updated.success).toBe(true);

    const read = await sendTestRequest({
      endpoint: skill.GET,
      user,
      toolExecutionContext,
      platform: Platform.AI,
      urlPathParams,
    });
    expect(read.success && read.data).toMatchObject({
      name: "Language Tutor",
      systemPrompt: "Ask which language the student wants to practice.",
      variants: [conversation],
      availableTools: [],
    });
  } finally {
    await db.delete(users).where(eq(users.id, user.id));
  }
});
