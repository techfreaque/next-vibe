import { afterEach, describe, expect, it, spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
} from "../../chat/testing/e2e-seed";
import { getStorageAdapter } from "../../chat/storage";
import * as workspaceFiles from "../../cortex/_shared/workspace-files";
import { cortexNodes } from "../../cortex/db";
import { CortexNodeType } from "../../cortex/enum";
import { RUN_CODE_LIMITS } from "./constants";
import { planMounts, storedFilesNamedInCode } from "./cortex-mount";

const logger = createEndpointLogger(false, defaultLocale);

describe("planMounts native prefix optimization", () => {
  const createdUsers: E2EAccount[] = [];

  afterEach(async () => {
    while (createdUsers.length > 0) {
      const account = createdUsers.pop();
      if (account) {
        await db
          .delete(cortexNodes)
          .where(eq(cortexNodes.userId, account.user.id));
        await deleteE2EUser(account);
      }
    }
  });

  it("loads stored binary files concurrently, skips already-mounted text, and skips over-budget binaries without reading storage", async () => {
    const e2eUser = await createE2EUser(
      `run-code-mount-${crypto.randomUUID()}@example.com`,
    );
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
        requested: [
          "/documents/exports",
          "/documents/exports/",
          "/documents/exports/readme.md",
        ],
        withoutCortex: false,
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
      expect(plan.mounted.map((file) => file.path).toSorted()).toEqual([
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

  it("reserves the input budget for a named PDF before unrelated workspace text", async () => {
    const account = await createE2EUser(
      `run-code-mount-${crypto.randomUUID()}@example.com`,
    );
    createdUsers.push(account);
    const { user } = account;
    const path = "/documents/project/report.pdf";
    const size = RUN_CODE_LIMITS.inputTotalBytes - 1024;
    await db.insert(cortexNodes).values([
      {
        userId: user.id,
        path: "/documents/unrelated.md",
        nodeType: CortexNodeType.FILE,
        content: "x".repeat(2048),
        size: 2048,
      },
      {
        userId: user.id,
        path,
        nodeType: CortexNodeType.FILE,
        frontmatter: {
          mediaUrl:
            "/api/en-US/vibe/agent/chat/threads/files/00000000-0000-4000-8000-000000000001/report.pdf",
        },
        size,
      },
    ]);
    const loadSpy = spyOn(workspaceFiles, "loadWorkspaceFileBytes").mockResolvedValue({
      bytes: Buffer.alloc(size),
      mimeType: "application/pdf",
      stored: true,
    });
    try {
      const plan = await planMounts({
        user,
        locale: defaultLocale,
        code: 'open(base + "/report.pdf")',
        requested: [],
        withoutCortex: false,
        logger,
      });
      expect(plan.files.map((file) => file.path)).toEqual([path]);
      expect(plan.mounted).toEqual([{ source: path, path, size }]);
      expect(plan.totalBytes).toBe(size);
    } finally {
      loadSpy.mockRestore();
    }
  });

  it("mounts a file the code names before the rest of its folder", async () => {
    const account = await createE2EUser(
      `run-code-mount-${crypto.randomUUID()}@example.com`,
    );
    createdUsers.push(account);
    const { user } = account;
    const names = ["a.zip", "b.zip", "c.zip", "report.pdf"];
    await db.insert(cortexNodes).values(
      names.map((name) => ({
        userId: user.id,
        path: `/documents/project/${name}`,
        nodeType: CortexNodeType.FILE,
        content: "",
        frontmatter: {
          mediaUrl: `/api/en-US/vibe/agent/chat/threads/files/00000000-0000-4000-8000-000000000001/${name}`,
        },
        // The size of the pointer, as in production: it does not tell the file's.
        size: 500,
      })),
    );
    const bytes = Buffer.alloc(Math.floor(RUN_CODE_LIMITS.inputTotalBytes / 3));
    const loadSpy = spyOn(
      workspaceFiles,
      "loadWorkspaceFileBytes",
    ).mockResolvedValue({ bytes, mimeType: "application/pdf", stored: true });
    const report = "/documents/project/report.pdf";
    try {
      for (const code of [
        'base = "/documents/project"; open(base + "/report.pdf")',
        'os.listdir("/documents/project"); open("/documents/project/report.pdf")',
      ]) {
        const plan = await planMounts({
          user,
          locale: defaultLocale,
          code,
          requested: [],
          withoutCortex: false,
          logger,
        });
        expect(plan.files[0]?.path).toBe(report);
        expect(plan.files).toHaveLength(3);
        expect(plan.mounted.map((file) => file.path)).toContain(report);
        expect(plan.notLoaded).toHaveLength(1);
      }
    } finally {
      loadSpy.mockRestore();
    }
  });

  it("loads what `files` lists before the files the code names", async () => {
    const e2eUser = await createE2EUser(
      `run-code-mount-${crypto.randomUUID()}@example.com`,
    );
    createdUsers.push(e2eUser);
    const { user } = e2eUser;
    await db.insert(cortexNodes).values(
      ["first.bin", "second.bin"].map((name) => ({
        userId: user.id,
        path: `/documents/parts/${name}`,
        nodeType: CortexNodeType.FILE,
        content: "",
        frontmatter: {
          mediaUrl: `/api/en-US/vibe/agent/chat/threads/files/00000000-0000-4000-8000-000000000001/${name}`,
        },
        size: RUN_CODE_LIMITS.inputTotalBytes * 0.6,
      })),
    );
    const loadSpy = spyOn(
      workspaceFiles,
      "loadWorkspaceFileBytes",
    ).mockImplementation(async () => ({
      // The real bytes count against the budget, not the recorded size.
      bytes: Buffer.alloc(RUN_CODE_LIMITS.inputTotalBytes * 0.6),
      mimeType: "application/octet-stream",
      stored: true,
    }));
    try {
      const plan = await planMounts({
        user,
        locale: defaultLocale,
        code: 'open("/documents/parts/first.bin")',
        requested: ["/documents/parts/second.bin"],
        withoutCortex: false,
        logger,
      });
      expect(plan.files.map((file) => file.path)).toEqual([
        "/documents/parts/second.bin",
      ]);
      expect(plan.refused).toEqual([
        { source: "/documents/parts/first.bin", reason: "too-large" },
      ]);
    } finally {
      loadSpy.mockRestore();
    }
  });

  it("loads the small files of a folder before its archives", async () => {
    const account = await createE2EUser(
      `run-code-mount-${crypto.randomUUID()}@example.com`,
    );
    createdUsers.push(account);
    const { user } = account;
    const third = Math.floor(RUN_CODE_LIMITS.inputTotalBytes / 3);
    const sizes = new Map([
      ["a.zip", third],
      ["b.zip", third],
      ["c.zip", third],
      ["main.c", 4096],
    ]);
    await db.insert(cortexNodes).values(
      [...sizes.keys()].map((name) => ({
        userId: user.id,
        path: `/documents/project/${name}`,
        nodeType: CortexNodeType.FILE,
        content: "",
        frontmatter: {
          mediaUrl: `/api/en-US/vibe/agent/chat/threads/files/00000000-0000-4000-8000-000000000001/${name}`,
        },
        // The pointer's size, the same for every file.
        size: 500,
      })),
    );
    const sizeOf = (name: string): number => sizes.get(name) ?? 0;
    const sizeSpy = spyOn(getStorageAdapter(), "getFileSize").mockImplementation(
      (...[, filename]) => Promise.resolve(sizeOf(filename)),
    );
    const loadSpy = spyOn(
      workspaceFiles,
      "loadWorkspaceFileBytes",
    ).mockImplementation(({ node }) =>
      Promise.resolve({
        bytes: Buffer.alloc(sizeOf(node.path.split("/").at(-1) ?? "")),
        mimeType: "application/octet-stream",
        stored: true,
      }),
    );
    try {
      const plan = await planMounts({
        user,
        locale: defaultLocale,
        code: 'for f in os.listdir("/documents/project"): open(f)',
        requested: [],
        withoutCortex: false,
        logger,
      });
      expect(plan.files[0]?.path).toBe("/documents/project/main.c");
      expect(plan.files).toHaveLength(3);
      expect(plan.refused.map(({ reason }) => reason)).toEqual(["too-large"]);

      // The retry the refusal asks for: the left-out file, listed in `files`.
      const leftOut = plan.refused[0]?.source ?? "";
      const retry = await planMounts({
        user,
        locale: defaultLocale,
        code: 'for f in os.listdir("/documents/project"): open(f)',
        requested: [leftOut],
        withoutCortex: false,
        logger,
      });
      expect(retry.files.map((file) => file.path)).toContain(leftOut);
    } finally {
      loadSpy.mockRestore();
      sizeSpy.mockRestore();
    }
  });

  it("loads a stored file whose path the code joins, and names what it left out", async () => {
    const e2eUser = await createE2EUser(
      `run-code-mount-${crypto.randomUUID()}@example.com`,
    );
    createdUsers.push(e2eUser);
    const { user } = e2eUser;
    const stored = (path: string): typeof cortexNodes.$inferInsert => ({
      userId: user.id,
      path,
      nodeType: CortexNodeType.FILE,
      content: "",
      frontmatter: {
        mediaUrl: `/api/en-US/vibe/agent/chat/threads/files/00000000-0000-4000-8000-000000000001/${path.split("/").at(-1)}`,
      },
      size: 16,
    });
    await db
      .insert(cortexNodes)
      .values([
        stored("/documents/project/state.json"),
        stored("/documents/project/other.json"),
      ]);
    const loadSpy = spyOn(
      workspaceFiles,
      "loadWorkspaceFileBytes",
    ).mockResolvedValue({
      bytes: Buffer.from("{}", "utf8"),
      mimeType: "application/json",
      stored: true,
    });
    try {
      const plan = await planMounts({
        user,
        locale: defaultLocale,
        code: 'open(os.path.join(base, "state.json"))',
        requested: [],
        withoutCortex: false,
        logger,
      });
      expect(plan.files.map((file) => file.path)).toEqual([
        "/documents/project/state.json",
      ]);
      expect(plan.mounted.map((file) => file.path)).toEqual([
        "/documents/project/state.json",
      ]);
      expect(plan.notLoaded).toEqual(["/documents/project/other.json"]);

      const readme = "/documents/project/readme.md";
      const outside = "/documents/elsewhere.md";
      await db.insert(cortexNodes).values(
        [readme, outside].map((path) => ({
          userId: user.id,
          path,
          nodeType: CortexNodeType.FILE,
          content: "# Notes",
          size: 7,
        })),
      );
      const literalFolder = await planMounts({
        user,
        locale: defaultLocale,
        code: 'os.listdir("/documents/project")',
        requested: [],
        withoutCortex: false,
        logger,
      });
      const folderFiles = [
        "/documents/project/other.json",
        readme,
        "/documents/project/state.json",
      ];
      expect(literalFolder.files.map((file) => file.path).toSorted()).toEqual([
        outside,
        ...folderFiles,
      ]);
      expect(literalFolder.mounted.map((file) => file.path).toSorted()).toEqual(
        folderFiles,
      );
      expect(literalFolder.notLoaded).toEqual([]);

      const many = Array.from({ length: RUN_CODE_LIMITS.inputFiles + 3 }).map(
        (_, index) => stored(`/documents/many/part-${index}.json`),
      );
      await db.insert(cortexNodes).values(many);
      const folder = await planMounts({
        user,
        locale: defaultLocale,
        code: 'open(f"/documents/many/part-{n}.json"); open(base + "state.json")',
        requested: [],
        withoutCortex: false,
        logger,
      });
      expect(folder.mounted).toHaveLength(RUN_CODE_LIMITS.inputFiles);
      expect(folder.mounted[0]?.path).toBe("/documents/project/state.json");
      expect(folder.overCount).toBe(4);
    } finally {
      loadSpy.mockRestore();
    }
  });
});

describe("storedFilesNamedInCode", () => {
  const paths = [
    "/documents/run/day-1.jsonl",
    "/documents/run/day-2.jsonl",
    "/documents/else/report.pdf",
  ];

  it("matches a file name and the folder of a composed path", () => {
    expect(storedFilesNamedInCode('base + "/report.pdf"', paths)).toEqual([
      "/documents/else/report.pdf",
    ]);
    for (const code of [
      'open(f"/documents/run/day-{n}.jsonl")',
      'open("/documents/run/day-%d.jsonl" % n)',
      'open("/documents/run/" + name)',
    ]) {
      expect(storedFilesNamedInCode(code, paths)).toEqual(paths.slice(0, 2));
    }
  });

  it("does not load everything for a path composed at the root", () => {
    expect(storedFilesNamedInCode('open(f"/documents/{name}")', paths)).toEqual(
      [],
    );
  });
});
