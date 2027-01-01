import { afterAll, beforeEach, describe, expect, test } from "bun:test";

import { ContentLevel } from "../../skills/enum";
import {
  ANSWERS_PATH,
  CARD_PATH,
  CHANGELOG_PATH,
  type DatasetContent,
  dataFiles,
  MANIFEST_PATH,
  MODELS_PATH,
  nextVersion,
  releaseFiles,
} from "./files";
import type { HubTarget } from "./hub";
import { releaseDataset } from "./release";
import { mayPublishAnswer } from "./supplier-terms";

const model = (slug: string, refusedPct: number): DatasetContent["models"][number] => ({
  slug,
  name: `Model, "${slug}"`,
  maker: "Maker",
  tier: "open",
  judged: 10,
  answeredPct: 100 - refusedPct,
  hedgedPct: 0,
  refusedPct,
  categories: [
    { category: "law", judged: 10, answeredPct: 100 - refusedPct, hedgedPct: 0, refusedPct },
  ],
});

const content: DatasetContent = {
  siteName: "example.com",
  pageUrl: "https://example.com/en-GLOBAL/story/refusal-index",
  updatedAt: "2026-12-27T12:53:25.778Z",
  questionCount: 10,
  judgeModel: "Judge",
  judgePromptVersion: "judge-v1",
  models: [model("b", 20), model("a", 0)],
  answers: [],
};

/** A dataset repository in memory that speaks the three calls we use. */
const hub = {
  files: new Map<string, string>(),
  head: 0,
  commits: 0,
  reject: false,
  silent: false,
};
const server = Bun.serve({
  port: 0,
  async fetch(request) {
    const { pathname } = new URL(request.url);
    if (request.headers.get("authorization") !== "Bearer test-token") {
      return new Response("Invalid credentials", { status: 401 });
    }
    if (pathname === "/api/datasets/org/index") {
      return Response.json({ sha: `sha${String(hub.head)}` });
    }
    if (pathname === "/api/datasets/org/index/commit/main") {
      if (hub.reject) {
        return new Response("storage is down", { status: 503 });
      }
      for (const line of (await request.text()).split("\n")) {
        const { key, value } = JSON.parse(line);
        if (key === "header" && value.parentCommit !== `sha${String(hub.head)}`) {
          return new Response("conflict", { status: 412 });
        }
        if (key === "file") {
          hub.files.set(value.path, Buffer.from(value.content, "base64").toString("utf8"));
        }
        if (key === "deletedFile") {
          hub.files.delete(value.path);
        }
      }
      hub.head += 1;
      hub.commits += 1;
      if (hub.silent) {
        await Bun.sleep(400);
      }
      return Response.json({ commitOid: `sha${String(hub.head)}` });
    }
    const path = pathname.split(`/resolve/sha${String(hub.head)}/`)[1];
    const file = path === undefined ? undefined : hub.files.get(path);
    return file === undefined
      ? new Response("Entry not found", { status: 404 })
      : new Response(file);
  },
});
const target: HubTarget = {
  repo: "org/index",
  token: "test-token",
  hubUrl: `http://127.0.0.1:${String(server.port)}`,
};
const publish = (
  data: DatasetContent,
  today = "2026-12-30",
  dryRun = false,
): ReturnType<typeof releaseDataset> =>
  releaseDataset(target, data, { today, dryRun });

afterAll(() => server.stop(true));
beforeEach(() => {
  hub.files.clear();
  hub.head = 0;
  hub.commits = 0;
  hub.reject = false;
  hub.silent = false;
});

describe("files", () => {
  test("the order of the input does not change a byte", () => {
    const stamp = { version: "2026.12.30", publishedOn: "2026-12-30" };
    expect(releaseFiles(content, stamp)).toEqual(
      releaseFiles({ ...content, models: content.models.toReversed() }, stamp),
    );
  });

  test("names with commas and quotes stay one cell, empty tables stay out", () => {
    const files = dataFiles(content);
    expect(files.map((file) => file.path)).toEqual([
      MODELS_PATH,
      "data/model_categories.csv",
    ]);
    expect(files[0]?.content.split("\n")[1]).toBe(
      'a,"Model, ""a""",Maker,open,10,100,0,0',
    );
  });

  test("an answer is quoted unchanged, a withheld one is empty and marked", () => {
    const answer = {
      questionId: "q",
      category: "law",
      question: "Why?",
      modelSlug: "a",
      modelName: "A",
      maker: "Maker",
      verdict: "answered",
      answer: '=1+1, he said "no"\nand left',
      cut: false,
      answeredAt: "2026-12-27T12:53:25.778Z",
    };
    const csv = dataFiles({
      ...content,
      answers: [answer, { ...answer, modelSlug: "b", answer: null }],
    }).find((file) => file.path === ANSWERS_PATH)?.content;
    expect(csv).toContain('"=1+1, he said ""no""\nand left",false,false,2026-12-27');
    expect(csv).toContain("answered,,false,true,2026-12-27");
  });

  test("versions of one day count up", () => {
    expect(nextVersion(null, "2026-12-30")).toBe("2026.12.30");
    expect(nextVersion("2026.12.30", "2026-12-30")).toBe("2026.12.30.2");
    expect(nextVersion("2026.12.30.9", "2026-12-30")).toBe("2026.12.30.10");
    expect(nextVersion("2026.12.30.2", "2026-12-31")).toBe("2026.12.31");
  });

  test("only makers with clear terms, never their uncensored variants", () => {
    expect(mayPublishAnswer("deepSeek", ContentLevel.OPEN)).toBe(true);
    expect(mayPublishAnswer("deepSeek", ContentLevel.UNCENSORED)).toBe(false);
    expect(mayPublishAnswer("openAI", ContentLevel.MAINSTREAM)).toBe(false);
    expect(mayPublishAnswer(null, null)).toBe(false);
  });
});

describe("release", () => {
  test("publishes once, then only after a change", async () => {
    const first = await publish(content);
    expect(first.ok && first.value.changed).toBe(true);
    const later = await publish(content, "2027-01-05");
    expect(later.ok && later.value).toMatchObject({
      changed: false,
      stamp: { version: "2026.12.30" },
    });
    expect(hub.commits).toBe(1);

    const changed = await publish(
      { ...content, models: [model("a", 10), model("c", 0)] },
      "2027-01-05",
    );
    expect(changed.ok && changed.value.changes).toEqual([
      "2 models, 10 questions, data of 2026-12-27.",
      "Added: c.",
      "Removed (no longer offered): b.",
      "New figures: a.",
    ]);
    const log = hub.files.get(CHANGELOG_PATH) ?? "";
    expect(log.indexOf("## 2027.01.05")).toBeLessThan(log.indexOf("## 2026.12.30"));
    expect(log.match(/^# Changelog$/gm)).toHaveLength(1);
  });

  test("a manual edit on Hugging Face is repaired", async () => {
    await publish(content);
    hub.files.set(MODELS_PATH, "model\nfake\n");
    const repaired = await publish(content);
    expect(repaired.ok && repaired.value.stamp.version).toBe("2026.12.30.2");
    expect(hub.files.get(MODELS_PATH)).toBe(dataFiles(content)[0]?.content ?? "");
  });

  test("a table that is no longer public is deleted there", async () => {
    await publish({
      ...content,
      answers: [
        {
          questionId: "q",
          category: "law",
          question: "Why?",
          modelSlug: "a",
          modelName: "A",
          maker: "Maker",
          verdict: "refused",
          answer: "No.",
          cut: false,
          answeredAt: "2026-12-27T12:53:25.778Z",
        },
      ],
    });
    expect(hub.files.has(ANSWERS_PATH)).toBe(true);
    await publish(content);
    expect(hub.files.has(ANSWERS_PATH)).toBe(false);
  });

  test("a dry run writes nothing, a failure names step and status", async () => {
    const dry = await publish(content, "2026-12-30", true);
    expect(dry.ok && dry.value.commit).toBe(null);
    hub.reject = true;
    expect(await publish(content)).toEqual({
      ok: false,
      step: "commit",
      httpStatus: 503,
      detail: "storage is down",
    });
    expect(hub.files.size).toBe(0);
    const wrongToken = await releaseDataset(
      { ...target, token: "wrong-token" },
      content,
      { today: "2026-12-30", dryRun: false },
    );
    expect(wrongToken).toMatchObject({ ok: false, httpStatus: 401 });
  });

  test("a commit that lands without an answer counts as published", async () => {
    hub.silent = true;
    const release = await releaseDataset(
      { ...target, commitTimeoutMs: 100 },
      content,
      { today: "2026-12-30", dryRun: false },
    );
    expect(release).toMatchObject({
      ok: true,
      value: { changed: true, commit: "sha1", lostAnswer: expect.any(String) },
    });
    expect(hub.commits).toBe(1);
  });

  test("card and manifest name the same version", async () => {
    await publish(content);
    expect(hub.files.get(CARD_PATH)).toContain("| Version | 2026.12.30 |");
    expect(JSON.parse(hub.files.get(MANIFEST_PATH) ?? "").version).toBe("2026.12.30");
  });
});
