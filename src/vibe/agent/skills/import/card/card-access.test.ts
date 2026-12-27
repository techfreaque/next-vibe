import { randomUUID } from "node:crypto";

import { afterAll, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type {
  JWTPublicPayloadType,
  JwtPrivatePayloadType,
} from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { userRoles } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { createTestSessionToken } from "next-vibe/tooling/testing/e2e/auth";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { NextRequest } from "next-vibe/ui/lib/request";

import exportDefinition from "../../[id]/export/definition";
import { scopedTranslation as exportScopedTranslation } from "../../[id]/export/i18n";
import { SkillExportRepository } from "../../[id]/export/repository";
import { GET } from "../../[id]/export/route";
import { customSkills } from "../../db";
import { SkillOwnershipType, SkillStatus } from "../../enum";
import importDefinition from "./definition";
import { SkillCardImportVisibility } from "./enum";
import { scopedTranslation } from "./i18n";
import { decodeCard } from "./parser";
import { SkillCardImportRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const context = rootlessToolExecutionContext();
const { t } = scopedTranslation.scopedT(defaultLocale);
const guest: JWTPublicPayloadType = {
  isPublic: true,
  leadId: randomUUID(),
  roles: [UserPermissionRole.PUBLIC],
};

const disposableUsers: string[] = [];

async function createReader(admin = false): Promise<JwtPrivatePayloadType> {
  const reader = await createTestUser(`card-reader-${randomUUID()}@example.invalid`);
  if (!reader.success) {
    expect.unreachable(reader.message);
  }
  const { user } = reader.data;
  disposableUsers.push(user.id);
  if (admin) {
    await db.insert(userRoles).values({ userId: user.id, role: UserPermissionRole.ADMIN });
    return { ...user, roles: [...user.roles, UserPermissionRole.ADMIN] };
  }
  return user;
}

afterAll(async () => {
  for (const userId of disposableUsers) {
    await deleteTestUser(userId);
  }
});

describe("portable skill access", () => {
  it("imports privately by default and allows only the owner to export until public", async () => {
    const stamp = randomUUID();
    const owner = await createTestUser(
      `card-${stamp}@example.invalid`,
      "Public Test Name",
    );
    expect(owner.success).toBe(true);
    if (!owner.success) {
      return;
    }
    const user = owner.data.user;
    disposableUsers.push(user.id);
    const payload = JSON.stringify({
      name: `Card ${stamp}`,
      description: "A fixture for skill ownership",
      creator: "Card Artist",
      avatar: "https://example.invalid/picture.png",
    });
    const input = importDefinition.POST.requestSchema.parse({ card: payload });
    expect(input.visibility).toBe(SkillCardImportVisibility.PRIVATE);

    const imported = await sendTestRequest({
      endpoint: importDefinition.POST,
      data: input,
      user,
      toolExecutionContext: context,
    });
    expect(imported.success).toBe(true);
    if (!imported.success) {
      return;
    }
    expect(imported.data.avatarUrl).toBeNull();
    expect(imported.data.sourceUrl).toBe("");
    const [row] = await db
      .select()
      .from(customSkills)
      .where(eq(customSkills.slug, imported.data.id));
    expect(row?.ownershipType).toBe(SkillOwnershipType.USER);
    expect(row?.status).toBe(SkillStatus.DRAFT);

    const repeated = await sendTestRequest({
      endpoint: importDefinition.POST,
      data: input,
      user,
      toolExecutionContext: context,
    });
    expect(
      repeated.success && repeated.data.alreadyImported && repeated.data.id,
    ).toBe(imported.data.id);

    const other = await createReader();
    const exportInput = {
      endpoint: exportDefinition.GET,
      urlPathParams: { id: imported.data.id },
      toolExecutionContext: context,
    };
    const admin = await createReader(true);
    for (const reader of [guest, other, admin]) {
      const denied = await sendTestRequest({ ...exportInput, user: reader });
      expect(denied.success).toBe(false);
      expect(!denied.success && denied.errorType).toEqual(
        ErrorResponseTypes.NOT_FOUND,
      );
    }
    const allowed = await sendTestRequest({ ...exportInput, user });
    expect(allowed.success).toBe(true);
    if (allowed.success) {
      expect(allowed.data.card).toContain("Card Artist");
      expect(allowed.data.pngFileName).toMatch(/\.card\.png$/);
      const decodedPng = decodeCard(allowed.data.pngBase64);
      expect(decodedPng.ok).toBe(true);
      if (decodedPng.ok) {
        expect(decodedPng.card.format).toBe("png");
        expect(decodedPng.card.data.creator).toBe("Card Artist");
      }
      const pngChunkText = decodedPng.ok
        ? JSON.stringify(decodedPng.card.data)
        : "";
      for (const secret of [
        user.id,
        user.leadId,
        owner.data.email,
        owner.data.publicName,
        "example.invalid",
        '"skillId"',
      ]) {
        expect(allowed.data.card).not.toContain(secret);
        expect(pngChunkText).not.toContain(secret);
      }
    }

    const auth = await createTestSessionToken(user);
    expect(auth.success).toBe(true);
    if (auth.success) {
      const response = await GET(
        new NextRequest(
          `http://localhost/api/${defaultLocale}/vibe/agent/skills/${imported.data.id}/export`,
          { headers: { authorization: `Bearer ${auth.data}` } },
        ),
        {
          params: Promise.resolve({
            locale: defaultLocale,
            id: imported.data.id,
          }),
        },
      );
      expect(response.status).toBe(200);
      expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    }

    await db
      .update(customSkills)
      .set({
        ownershipType: SkillOwnershipType.PUBLIC,
        status: SkillStatus.PUBLISHED,
      })
      .where(eq(customSkills.slug, imported.data.id));
    const published = await sendTestRequest({ ...exportInput, user: guest });
    expect(published.success).toBe(true);
    if (published.success) {
      expect(published.data.card).toContain(`/skill/${imported.data.id}`);
    }
  });

  it("rejects an admin-only built-in even for admins and allows public built-ins", async () => {
    const admin = await createReader(true);
    const request = {
      endpoint: exportDefinition.GET,
      toolExecutionContext: context,
    };
    for (const user of [admin, guest]) {
      for (const id of ["vibe-coder", "vibe-coder__default"]) {
        const denied = await sendTestRequest({
          ...request,
          urlPathParams: { id },
          user,
        });
        expect(denied.success).toBe(false);
        expect(!denied.success && denied.errorType).toEqual(
          ErrorResponseTypes.NOT_FOUND,
        );
      }
    }
    const publicCard = await sendTestRequest({
      ...request,
      urlPathParams: { id: "storyteller" },
      user: guest,
    });
    expect(publicCard.success).toBe(true);
    if (publicCard.success) {
      expect(publicCard.data.pngFileName).toBe("storyteller.card.png");
      const decoded = decodeCard(publicCard.data.pngBase64);
      expect(decoded.ok && decoded.card.format).toBe("png");
      expect(decoded.ok && decoded.card.data.name).toBe("Storyteller");

      // AI/MCP/cron callers get the card JSON only, never the PNG blob.
      for (const agentPlatform of [Platform.AI, Platform.MCP, Platform.CRON]) {
        const agentCard = await SkillExportRepository.exportCard(
          { id: "storyteller" },
          guest,
          logger,
          defaultLocale,
          exportScopedTranslation.scopedT(defaultLocale).t,
          agentPlatform,
        );
        expect(agentCard.success).toBe(true);
        if (agentCard.success) {
          expect(agentCard.data.pngBase64).toBe("");
          expect(agentCard.data.card).toContain("chara_card_v2");
          expect(agentCard.data.pngFileName).toBe("storyteller.card.png");
        }
      }

      // Full round-trip: export PNG -> import PNG card -> skill created with avatar
      const importer = await createTestUser(
        `roundtrip-${randomUUID()}@example.invalid`,
        "Roundtrip Tester",
      );
      expect(importer.success).toBe(true);
      if (importer.success) {
        disposableUsers.push(importer.data.user.id);
        const reimported = await sendTestRequest({
          endpoint: importDefinition.POST,
          data: importDefinition.POST.requestSchema.parse({
            card: publicCard.data.pngBase64,
          }),
          user: importer.data.user,
          toolExecutionContext: context,
        });
        expect(reimported.success).toBe(true);
        if (reimported.success) {
          expect(reimported.data.name).toBe("Storyteller");
          expect(reimported.data.importedFields).toContain("name");
          expect(reimported.data.importedFields).toContain("description");
        }
      }
    }
  });

  it("rejects guests and counts failed attempts by signed-in account before parsing", async () => {
    const attempt = (
      id: string,
      leadId = randomUUID(),
    ): ReturnType<typeof SkillCardImportRepository.importCard> =>
      SkillCardImportRepository.importCard(
        { card: "{invalid", visibility: SkillCardImportVisibility.PRIVATE },
        { id, isPublic: false, leadId, roles: [UserPermissionRole.CUSTOMER] },
        logger,
        defaultLocale,
        t,
        context,
      );
    const denied = await SkillCardImportRepository.importCard(
      { card: "{invalid", visibility: SkillCardImportVisibility.PRIVATE },
      guest,
      logger,
      defaultLocale,
      t,
      context,
    );
    expect(!denied.success && denied.errorType).toEqual(
      ErrorResponseTypes.UNAUTHORIZED,
    );

    const userId = randomUUID();
    for (let index = 0; index < 60; index++) {
      const result = await attempt(userId);
      expect(!result.success && result.errorType).toEqual(
        ErrorResponseTypes.VALIDATION_ERROR,
      );
    }
    const blocked = await attempt(userId);
    expect(!blocked.success && blocked.errorType).toEqual(
      ErrorResponseTypes.BAD_REQUEST,
    );
    const other = await attempt(randomUUID());
    expect(!other.success && other.errorType).toEqual(
      ErrorResponseTypes.VALIDATION_ERROR,
    );
  });
});
