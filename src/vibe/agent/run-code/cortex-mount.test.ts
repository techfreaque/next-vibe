import { afterEach, describe, expect, it, spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  createE2ECreditUser,
  type E2ECreditUser,
} from "../ai-stream/testing/e2e-credit-user";
import * as workspaceFiles from "../cortex/_shared/workspace-files";
import { cortexNodes } from "../cortex/db";
import { CortexNodeType } from "../cortex/enum";
import { RUN_CODE_LIMITS } from "./constants";
import { planMounts } from "./cortex-mount";

const logger = createEndpointLogger(false, defaultLocale);

describe("planMounts native prefix optimization", () => {
  const createdUsers: E2ECreditUser[] = [];

  afterEach(async () => {
    while (createdUsers.length > 0) {
      const account = createdUsers.pop();
      if (account) {
        await db
          .delete(cortexNodes)
          .where(eq(cortexNodes.userId, account.user.id));
        await account.remove();
      }
    }
  });

  it("loads stored binary files concurrently, skips already-mounted text, and skips over-budget binaries without reading storage", async () => {
    const e2eUser = await createE2ECreditUser("run-code-mount", 0);
    createdUsers.push(e2eUser);
    const { user } = e2eUser;

    const pointerFrontmatter = (name: string): Record<string, string> => ({
      mediaUrl: `/api/en-US/vibe/agent/chat/threads/files/00000000-0000-4000-8000-000000000001/${name}`,
    });

    await db.insert(cortexNodes).values([
      {
        userId: user.id,
        path: "/documents/exports/readme.md",
        nodeType: CortexNodeType.FILE,
        content: "# already mounted as text",
        size: 25,
      },
      {
        userId: user.id,
        path: "/documents/exports/a.bin",
        nodeType: CortexNodeType.FILE,
        content: "",
        frontmatter: pointerFrontmatter("a.bin"),
        size: 16,
      },
      {
        userId: user.id,
        path: "/documents/exports/b.bin",
        nodeType: CortexNodeType.FILE,
        content: "",
        frontmatter: pointerFrontmatter("b.bin"),
        size: 16,
      },
      {
        userId: user.id,
        path: "/documents/exports/huge.bin",
        nodeType: CortexNodeType.FILE,
        content: "",
        frontmatter: pointerFrontmatter("huge.bin"),
        size: RUN_CODE_LIMITS.inputTotalBytes + 1,
      },
    ]);

    let activeLoads = 0;
    let maxConcurrentLoads = 0;
    const loadedPaths: string[] = [];
    const loadSpy = spyOn(
      workspaceFiles,
      "loadWorkspaceFileBytes",
    ).mockImplementation(async ({ node }) => {
      loadedPaths.push(node.path);
      activeLoads += 1;
      maxConcurrentLoads = Math.max(maxConcurrentLoads, activeLoads);
      await Bun.sleep(25);
      activeLoads -= 1;
      return {
        bytes: Buffer.from(`bytes:${node.path}`, "utf8"),
        mimeType: "application/octet-stream",
        stored: true,
      };
    });

    try {
      const plan = await planMounts({
        user,
        locale: defaultLocale,
        code: 'os.listdir("/documents/exports")',
        requested: ["/documents/exports", "/documents/exports/"],
        incognito: false,
        logger,
      });

      // Only the two in-budget binary pointers were loaded from storage, in parallel.
      expect(loadedPaths.toSorted()).toEqual([
        "/documents/exports/a.bin",
        "/documents/exports/b.bin",
      ]);
      expect(maxConcurrentLoads).toBe(2);

      // The text file was mounted automatically, binaries were mounted, huge.bin was refused without storage read.
      expect(plan.files.map((file) => file.path).toSorted()).toEqual([
        "/documents/exports/a.bin",
        "/documents/exports/b.bin",
        "/documents/exports/readme.md",
      ]);
      expect(plan.refused).toEqual([
        { source: "/documents/exports/huge.bin", reason: "too-large" },
      ]);
    } finally {
      loadSpy.mockRestore();
    }
  });
});
