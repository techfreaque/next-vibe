import "server-only";

import { randomUUID } from "node:crypto";
import { eq, inArray } from "drizzle-orm";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { expect, it } from "vitest";

import { cortexDownloadUrl } from "../_shared/document-download";
import { getLocaleRootsSync } from "../_shared/roots";
import { cortexNodes } from "../db";
import { CortexNodeType } from "../enum";
import definition from "./definition";
import { CortexExistsRepository } from "./repository";

it("resolves Cortex files in one batch without treating missing paths as errors", async () => {
  const user = await resolveTestAdminUser();
  const locale = "de-DE";
  const { documents } = getLocaleRootsSync(locale);
  const name = `exists-${randomUUID()}.md`;
  const dir = `/documents/exists-${randomUUID()}`;
  const file = `${dir}/${name}`;
  const fileId = randomUUID();
  const dirId = randomUUID();
  const alias = `/documents/${name}`;
  const missing = `${dir}/missing.md`;
  const missingVirtual = `/tasks/${randomUUID()}.md`;
  const url = cortexDownloadUrl("", locale, file);

  try {
    await db.insert(cortexNodes).values([
      { id: dirId, userId: user.id, path: dir, nodeType: CortexNodeType.DIR },
      { id: fileId, userId: user.id, path: file, nodeType: CortexNodeType.FILE, content: "Exists" },
    ]);

    const result = await sendTestRequest({
      endpoint: definition.POST,
      user,
      data: { paths: [alias, missing, url, dir, missingVirtual, alias] },
      toolExecutionContext: undefined,
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.results).toEqual([
        { path: alias, exists: true, resolvedPath: file },
        { path: missing, exists: false },
        { path: url, exists: true, resolvedPath: file },
        { path: dir, exists: false },
        { path: missingVirtual, exists: false },
      ]);
    }

    const localPath = `${documents}/${name}`;
    const localized = await CortexExistsRepository.check(
      { paths: [localPath] },
      user,
      locale,
      createEndpointLogger(false, locale),
    );
    expect(localized.success && localized.data.results).toEqual([
      { path: localPath, exists: true, resolvedPath: file },
    ]);

    await db
      .update(cortexNodes)
      .set({ isDeleted: true })
      .where(eq(cortexNodes.id, fileId));
    const afterDelete = await sendTestRequest({
      endpoint: definition.POST,
      user,
      data: { paths: [file, alias] },
      toolExecutionContext: undefined,
    });
    expect(afterDelete.success && afterDelete.data.results).toEqual([
      { path: file, exists: false },
      { path: alias, exists: false },
    ]);
  } finally {
    await db.delete(cortexNodes).where(inArray(cortexNodes.id, [fileId, dirId]));
  }
});
