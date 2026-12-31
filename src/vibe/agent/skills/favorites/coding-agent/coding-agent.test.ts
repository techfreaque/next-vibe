import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ChatModelId } from "../../../ai-stream/models";
import type { CodingAgentPreference } from "../../../chat/settings/coding-agent-preference";
import { scopedTranslation as settingsTranslation } from "../../../chat/settings/i18n";
import { ModelSelectionType } from "../../enum";
import { chatFavorites } from "../db";
import type { CodingAgentSaveRequest } from "./definition";
import { scopedTranslation } from "./i18n";

const folder = mkdtempSync(join(tmpdir(), "vibe-coding-agent-"));
const pg = new PGlite();
const db = drizzle(pg);
const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
let user: JwtPrivatePayloadType;

beforeAll(async () => {
  const database = { ...(await import("next-vibe/database/index")) };
  const client = { ...(await import("next-vibe/database/client")) };
  void mock.module("next-vibe/database/index", () => ({
    ...database,
    db,
    isPglite: true,
    supportsAdvancedSql: false,
  }));
  void mock.module("next-vibe/database/client", () => ({
    ...client,
    isPglite: true,
    pool: {
      async query(query: string, values?: Array<string | number>) {
        return values
          ? await pg.query(query, values)
          : (await pg.exec(query)).at(-1);
      },
    },
  }));
  const { DatabaseMigrationRepository } =
    await import("next-vibe/database/migrate/repository");
  const migration = await import("next-vibe/database/migrate/i18n");
  const migrated = await DatabaseMigrationRepository.runMigrations(
    migration.scopedTranslation.scopedT(defaultLocale).t,
    logger,
  );
  expect(migrated.success).toBe(true);
  const { createE2EUser } = await import("../../../chat/testing/e2e-seed");
  const seeded = await createE2EUser("coding-agent@example.invalid");
  user = { ...seeded.user, roles: [UserPermissionRole.ADMIN] };
}, 60_000); // Applies every migration.

afterAll(async () => {
  await pg.close();
  await Bun.spawn(["find", folder, "-depth", "-delete"]).exited;
});

async function save(
  data: CodingAgentSaveRequest,
): ReturnType<
  typeof import("./repository").CodingAgentFavoriteRepository.save
> {
  const { CodingAgentFavoriteRepository } = await import("./repository");
  return CodingAgentFavoriteRepository.save({
    data,
    user,
    logger,
    locale: defaultLocale,
    t,
  });
}

it("saves one Vibe Coder favorite per subscription and updates it", async () => {
  const { CodingAgentFavoriteRepository } = await import("./repository");
  await db.insert(chatFavorites).values({
    userId: user.id,
    slug: "my-claude",
    skillId: "vibe-coder",
    customVariantName: "My Claude",
    modelSelection: {
      selectionType: ModelSelectionType.MANUAL,
      manualModelId: ChatModelId.NATIVE_CLAUDE_SONNET_56,
    },
    position: 0,
  });
  expect(await CodingAgentFavoriteRepository.readCodingAgents(user.id)).toEqual([]);

  const first = await save({
    provider: "claude-code",
    cwd: folder,
    sandbox: "workspace-write",
  });
  expect(first.success && first.data.agent).toMatchObject({
    name: "Claude",
    skillId: "vibe-coder",
    modelId: ChatModelId.NATIVE_CLAUDE_SONNET_56,
    cwd: folder,
    effort: null,
  });
  const second = await save({
    provider: "claude-code",
    cwd: folder,
    sandbox: "read-only",
    effort: "high",
  });
  expect(second.success && second.data.agent).toMatchObject({
    id: first.success ? first.data.agent.id : "",
    sandbox: "read-only",
    effort: "high",
  });
  const codex = await save({
    provider: "codex",
    cwd: folder,
    sandbox: "workspace-write",
  });
  expect(codex.success && codex.data.agent.name).toBe("ChatGPT");

  const rows = await db.select().from(chatFavorites);
  expect(rows.find(({ slug }) => slug === "my-claude")?.nativeOptions).toBeNull();
  expect(
    rows.filter(
      ({ skillId, nativeOptions }) =>
        skillId === "vibe-coder" && nativeOptions,
    ),
  ).toHaveLength(2);
});

it("refuses a folder that does not exist and names it", async () => {
  const cwd = join(folder, "missing");
  const result = await save({
    provider: "claude-code",
    cwd,
    sandbox: "workspace-write",
  });
  expect(!result.success && result.message).toContain(cwd);
});

it("accepts only a coding choice that can run", async () => {
  const { checkCodingAgentPreference } =
    await import("../../../chat/settings/coding-agent-check");
  const { t: settingsT } = settingsTranslation.scopedT(defaultLocale);
  const check = (
    preference: CodingAgentPreference,
  ): ReturnType<typeof checkCodingAgentPreference> =>
    checkCodingAgentPreference(preference, user.id, settingsT);
  const claude = ChatModelId.NATIVE_CLAUDE_SONNET_56;
  const missing = join(folder, "missing");

  expect(
    await check({ model: claude, cwd: folder, sandbox: "read-only" }),
  ).toMatchObject({ success: true });
  expect(await check({ model: ChatModelId.KIMI_K3 })).toMatchObject({
    success: true,
  });
  expect(await check({ model: claude, cwd: missing })).toMatchObject({
    success: false,
    message: expect.stringContaining(missing),
  });
  // A model that is paid with credits has no folder on this computer.
  expect(
    await check({ model: ChatModelId.KIMI_K3, cwd: folder }),
  ).toMatchObject({ success: false });
  expect(await check({ model: "withdrawn-model" })).toMatchObject({
    success: false,
  });
  expect(await check({ favoriteId: crypto.randomUUID() })).toMatchObject({
    success: false,
  });
});
