import { expect, it, mock } from "bun:test";
import { getTableName } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CortexRevisionSource } from "../revisions/enum";
import type { MountWriteContext } from "./resolver";

const userId = "c8d910af-b361-4b3d-9374-e894d0a17929";
const skill = {
  id: "5f0f2b8e-3c55-4d0b-9a0e-6b2f4c1d7e90",
  slug: "fixture-skill",
  userId,
  toolGuardrails: null,
};
const deletedTables: string[] = [];
const deletedFavorite = { id: "c59568ba-a531-45ed-96ab-a8693ec3648c" };
const returnDeletedFavorites = mock(() => Promise.resolve([deletedFavorite]));
const publishFavoritesListChange = mock((): void => undefined);
const publishSkillListChange = mock((): void => undefined);
const tx = {
  delete: (table: PgTable) => {
    const tableName = getTableName(table);
    deletedTables.push(tableName);
    return {
      where: () => ({
        returning: () =>
          tableName === "chat_favorites"
            ? returnDeletedFavorites()
            : Promise.resolve([skill]),
      }),
    };
  },
};
void mock.module("next-vibe/database", () => ({
  db: {
    select: () => ({
      from: () => ({ where: () => Promise.resolve([skill]) }),
    }),
    transaction: <T>(run: (t: typeof tx) => Promise<T>): Promise<T> => run(tx),
  },
}));
void mock.module("../../skills/favorites/list-invalidation", () => ({
  publishFavoritesListChange,
}));
void mock.module("../../skills/list/list-invalidation", () => ({
  publishSkillListChange,
}));

const ctx: MountWriteContext = {
  userId,
  user: {
    id: userId,
    isPublic: false,
    leadId: "bc23e53d-cfb2-4023-b73e-92c384f90e2e",
    roles: [UserPermissionRole.CUSTOMER],
  },
  locale: defaultLocale,
  logger: createEndpointLogger(false, defaultLocale),
  toolExecutionContext: rootlessToolExecutionContext(),
  actor: CortexRevisionSource.USER,
};

it("removes the skill's favorites with a skill deleted through its file", async () => {
  // Prod 2026-12-11: a favorite outlived its skill and every favorite list
  // and chat page read missed it until the skill was recreated.
  const { deleteSkillPath } = await import("./skills");
  expect(await deleteSkillPath(ctx, "/skills/fixture-skill.md")).toEqual({
    path: "/skills/fixture-skill.md",
    deleted: true,
  });
  expect(deletedTables).toEqual(["chat_favorites", "custom_skills"]);
  expect(publishFavoritesListChange).toHaveBeenCalledTimes(1);
  expect(publishFavoritesListChange).toHaveBeenCalledWith(userId, ctx.logger);
  expect(publishSkillListChange).toHaveBeenCalledWith(skill, ctx.logger);
});

it("only invalidates the skill list when the delete returns no favorites", async () => {
  const { deleteSkillPath } = await import("./skills");
  returnDeletedFavorites.mockResolvedValueOnce([]);
  publishFavoritesListChange.mockClear();
  publishSkillListChange.mockClear();

  expect(await deleteSkillPath(ctx, "/skills/fixture-skill.md")).toEqual({
    path: "/skills/fixture-skill.md",
    deleted: true,
  });
  expect(publishFavoritesListChange).not.toHaveBeenCalled();
  expect(publishSkillListChange).toHaveBeenCalledWith(skill, ctx.logger);
});

it("answers a write for a skill the caller does not have as skill-not-found", async () => {
  const { writeSkillPath } = await import("./skills");
  expect(await writeSkillPath(ctx, "/skills/missing.md", "body")).toEqual({
    failure: "skill-not-found",
  });
});
