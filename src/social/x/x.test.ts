/**
 * X on isolated PGlite with its real migration. X itself is a stand-in at the
 * fetch boundary: nothing here can reach the real service.
 */

import { PGlite } from "@electric-sql/pglite";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  mock,
  spyOn,
} from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { applyTestMigrationStatements } from "next-vibe/tooling/testing/testing-suite/test-database";

import { finishSignIn, startSignIn } from "./account";
import { xAccount, xMentions, xPosts } from "./db";
import { XPostState, XReplyFilter } from "./enum";
import { xEnv } from "./env";
import { scopedTranslation } from "./i18n";
import type { XPostRequest, XPostResponse } from "./post/definition";
import { XRepository } from "./repository";
import {
  composePost,
  countCharacters,
  hasLink,
  isOptOut,
  postFingerprint,
  postPrice,
  X_PRICE,
} from "./text";

const pg = new PGlite();
const database = drizzle(pg);
mock.module("next-vibe/database", () => ({ db: database }));
const keptFiles: { path: string; size: number }[] = [];
mock.module("next-vibe/agent/cortex/_shared/workspace-files", () => ({
  saveWorkspaceFile: async (file: { path: string; bytes: Uint8Array }) => {
    keptFiles.push({ path: file.path, size: file.bytes.length });
    return { success: true, data: { path: file.path } };
  },
}));

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const admin: JwtPayloadType = {
  isPublic: false,
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.ADMIN],
};

type Answer = { status: number; body: object } | "noAnswer";
interface Call {
  method: string;
  path: string;
  body: string;
}
let calls: Call[] = [];
let answers: Record<string, Answer[]> = {};
let nextId = 1_000;
let owner = "test_bot";
const realFetch = globalThis.fetch;

function standIn(call: Call): Answer {
  const queued = answers[`${call.method} ${call.path}`]?.shift();
  if (queued) {
    return queued;
  }
  switch (`${call.method} ${call.path}`) {
    case "POST /2/oauth2/token":
      nextId += 1;
      return {
        status: 200,
        body: {
          access_token: `access-${nextId}`,
          refresh_token: `refresh-${nextId}`,
          expires_in: 7200,
        },
      };
    case "GET /2/users/me":
      return { status: 200, body: { data: { id: "1", username: owner } } };
    case "POST /2/tweets":
      nextId += 1;
      return { status: 201, body: { data: { id: String(nextId) } } };
    case "GET /2/users/1/tweets":
    case "GET /2/users/1/mentions":
      return { status: 200, body: { meta: {} } };
    default:
      return { status: 200, body: { data: { deleted: true } } };
  }
}

const fakeFetch = async (
  input: string | URL | Request,
  init?: RequestInit,
): Promise<Response> => {
  const url = new URL(input instanceof Request ? input.url : input);
  expect(url.origin).toBe("https://api.x.com");
  const call = {
    method: init?.method ?? "GET",
    path: url.pathname,
    body: String(init?.body ?? url.search),
  };
  calls.push(call);
  const answer = standIn(call);
  if (answer === "noAnswer") {
    return Promise.reject(new Error("socket closed"));
  }
  return Response.json(answer.body, { status: answer.status });
};

function sentPosts(): Call[] {
  return calls.filter(
    ({ method, path }) => method === "POST" && path === "/2/tweets",
  );
}

async function post(
  data: Partial<XPostRequest>,
): Promise<XPostResponse | string> {
  const result = await XRepository.post(
    { send: true, ...data },
    admin,
    logger,
    defaultLocale,
    {
      platform: Platform.NEXT_API,
      toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
    },
  );
  return result.success ? result.data : result.message;
}

function sent(result: XPostResponse | string): XPostResponse {
  if (typeof result === "string") {
    expect(result).toBe("a saved post");
  }
  return result as XPostResponse;
}

async function signIn(): Promise<string> {
  const url = await startSignIn();
  const state = new URL(url ?? "").searchParams.get("state") ?? "";
  return finishSignIn("code", state, logger);
}

async function mention(
  id: string,
  text: string,
  authorId = "50",
): Promise<void> {
  await database.insert(xMentions).values({
    id,
    conversationId: "900",
    authorId,
    authorHandle: `reader_${authorId}`,
    authorName: "Reader",
    text,
    writtenAt: new Date(Number(id) * 1000),
    optOut: isOptOut(text),
  });
}

describe("x", () => {
  beforeAll(async () => {
    globalThis.fetch = Object.assign(fakeFetch, {
      preconnect: realFetch.preconnect,
    });
    Object.assign(xEnv, {
      X_ACCOUNT: "@test_bot",
      X_CLIENT_ID: "client-id-for-tests",
      X_CLIENT_SECRET: "client-secret-for-tests",
    });
    await applyTestMigrationStatements(
      pg,
      "20261230164000_x_account",
      (statement) => statement.includes('"x_'),
    );
  });
  afterAll(async () => {
    globalThis.fetch = realFetch;
    await pg.close();
  });
  beforeEach(async () => {
    owner = "test_bot";
    answers = {};
    await pg.exec(
      "truncate x_account, x_posts, x_mentions, x_charges restart identity cascade",
    );
    expect(await signIn()).toBe("connected");
    calls = [];
  });

  it("connects only the allowed account, once per sign-in, and stores no readable token", async () => {
    const [row] = await database.select().from(xAccount);
    expect(row?.handle).toBe("test_bot");
    expect(row?.tokensEncrypted).not.toContain("access-");

    owner = "somebody_else";
    expect(await signIn()).toBe("wrongAccount");
    const url = await startSignIn();
    const state = new URL(url ?? "").searchParams.get("state") ?? "";
    expect(await finishSignIn("code", "invented", logger)).toBe("expired");
    owner = "test_bot";
    expect(await finishSignIn("code", state, logger)).toBe("connected");
    expect(await finishSignIn("code", state, logger)).toBe("expired");
  });

  it("replaces the tokens once when two requests need them at the same time", async () => {
    await database.update(xAccount).set({ tokensExpireAt: new Date(0) });
    await Promise.all([post({ text: "One" }), post({ text: "Two" })]);
    expect(
      calls.filter(({ path }) => path === "/2/oauth2/token"),
    ).toHaveLength(1);
    expect(sentPosts()).toHaveLength(2);
  });

  it("saves a draft without telling X, then sends that draft", async () => {
    const draft = sent(await post({ text: "Hello", send: false }));
    expect(draft.post.state).toBe(XPostState.DRAFT);
    expect(calls).toHaveLength(0);
    const done = sent(
      await post({ draftId: draft.post.id, text: "Hello again" }),
    );
    expect(done.post.id).toBe(draft.post.id);
    expect(done.post.state).toBe(XPostState.SENT);
    expect(sentPosts()[0]?.body).toContain("Hello again");
  });

  it("keeps a chosen picture as one file and refuses what X does not take", async () => {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]);
    const image = `data:image/png;base64,${png.toString("base64")}`;
    const first = sent(await post({ text: "Look", image, send: false }));
    const again = sent(await post({ text: "Look", image, send: false }));
    expect(first.post.image).toMatch(/^\/documents\/x\/[0-9a-f]{16}\.png$/u);
    expect(again.post.id).toBe(first.post.id);
    expect(keptFiles[0]).toEqual({
      path: first.post.image ?? "",
      size: png.length,
    });
    const gif = Buffer.from("GIF89a").toString("base64");
    expect(
      await post({ text: "Look", image: `data:image/png;base64,${gif}` }),
    ).toBe(t("post.imageUnusable"));
    expect(calls).toHaveLength(0);
  });

  it("sends the same post once, also when it is asked twice at once", async () => {
    const link = "https://example.com/a";
    await Promise.all([
      post({ text: "Same", link }),
      post({ text: "Same", link }),
    ]);
    const again = sent(await post({ text: "Same", link }));
    expect(again.alreadySent).toBe(true);
    expect(sentPosts()).toHaveLength(1);
    const list = await XRepository.posts({ page: 1 }, logger, t);
    expect(list.success && list.data.status.monthUsd).toBe(0.2);
  });

  it("finds a post by its text or its id", async () => {
    const draft = sent(await post({ text: "100% ours", send: false }));
    sent(await post({ text: "Something else", send: false }));
    for (const search of ["100%", draft.post.id]) {
      const list = await XRepository.posts({ page: 1, search }, logger, t);
      expect(list.success && list.data.posts.map((row) => row.id)).toEqual([
        draft.post.id,
      ]);
    }
  });

  it("sends one post for a key, whatever the second text says", async () => {
    const key = "diary:2026-12-30";
    const draft = sent(await post({ key, text: "First", send: false }));
    const changed = sent(await post({ key, text: "Better", send: false }));
    expect(changed.post.id).toBe(draft.post.id);
    expect(changed.post.text).toBe("Better");
    sent(await post({ key, text: "Better" }));
    const again = sent(await post({ key, text: "Another day, another text" }));
    expect(again.alreadySent).toBe(true);
    expect(sentPosts()).toHaveLength(1);
  });

  it("never repeats a post X did not confirm, and finds it in the timeline", async () => {
    const link = "https://example.com/a";
    answers = { "POST /2/tweets": ["noAnswer"] };
    expect(await post({ text: "Fish & chips", link })).toBe(
      t("failure.unclear"),
    );
    expect(await post({ text: "Fish & chips", link })).toBe(t("post.unclear"));
    expect(sentPosts()).toHaveLength(1);

    const attemptedAt = new Date(Date.now() - 5 * 60_000);
    await database.update(xPosts).set({ attemptedAt });
    answers = {
      "GET /2/users/1/tweets": [
        {
          status: 200,
          body: {
            data: [
              {
                id: "777",
                text: "Fish &amp; chips\n\nhttps://t.co/abc",
                created_at: attemptedAt.toISOString(),
                public_metrics: { impression_count: 12, like_count: 3 },
              },
            ],
          },
        },
      ],
    };
    const read = await XRepository.refresh(
      { posts: true, replies: false },
      logger,
      t,
    );
    expect(read.success).toBe(true);
    const rows = await database.select().from(xPosts);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      state: XPostState.SENT,
      xId: "777",
      views: 12,
      likes: 3,
    });
  });

  it("lets a post that never arrived be sent again", async () => {
    answers = { "POST /2/tweets": [{ status: 503, body: {} }] };
    expect(await post({ text: "Lost" })).toBe(t("failure.unclear"));
    await database.update(xPosts).set({ attemptedAt: new Date(0) });
    await XRepository.refresh({ posts: true, replies: false }, logger, t);
    const [row] = await database.select().from(xPosts);
    expect(row?.state).toBe(XPostState.FAILED);
    expect(sent(await post({ text: "Lost" })).post.state).toBe(XPostState.SENT);
  });

  it("says why X refused and what is missing", async () => {
    answers = {
      "POST /2/tweets": [
        { status: 403, body: { detail: "Duplicate content." } },
        { status: 402, body: { title: "CreditsDepleted" } },
      ],
    };
    expect(await post({ text: "A" })).toContain("Duplicate content.");
    expect(await post({ text: "A" })).toBe(t("failure.credits"));
    expect(sent(await post({ text: "A" })).post.state).toBe(XPostState.SENT);
  });

  it("refuses a post without a connected account and logs no error", async () => {
    await database.delete(xAccount);
    const errors = spyOn(logger, "error");
    expect(await post({ text: "Nobody" })).toBe(t("failure.signedOut"));
    expect(errors).not.toHaveBeenCalled();
    expect(sentPosts()).toHaveLength(0);
  });

  it("reads new replies once and shows the whole conversation", async () => {
    const root = sent(await post({ text: "Root" }));
    const [saved] = await database
      .select()
      .from(xPosts)
      .where(eq(xPosts.id, root.post.id));
    const conversation = saved?.xId ?? "";
    const reply = (id: string, authorId: string, text: string): object => ({
      id,
      author_id: authorId,
      conversation_id: conversation,
      text,
      created_at: new Date(Date.now() + Number(id)).toISOString(),
    });
    answers = {
      "GET /2/users/1/mentions": [
        {
          status: 200,
          body: {
            data: [
              reply("99", "50", "@test_bot Why?"),
              reply("100", "1", "@test_bot my own"),
              reply("98", "51", "@test_bot Another person"),
            ],
            includes: {
              users: [
                { id: "50", username: "reader", name: "Reader" },
                { id: "51", username: "other", name: "Other" },
                { id: "1", username: "test_bot", name: "Bot" },
              ],
            },
          },
        },
      ],
    };
    const read = await XRepository.refresh(
      { posts: false, replies: true },
      logger,
      t,
    );
    expect(read.success && read.data.newReplies).toBe(2);
    await XRepository.refresh({ posts: false, replies: true }, logger, t);
    expect(calls.at(-1)?.body).toContain("since_id=99");

    const open = await XRepository.replies(
      { show: XReplyFilter.OPEN, page: 1 },
      logger,
      t,
    );
    expect(open.success && open.data.total).toBe(2);
    expect(
      open.success &&
        open.data.items
          .find(({ id }) => id === "99")
          ?.conversation.map(({ ours, text }) => [ours, text]),
    ).toEqual([
      [true, "Root"],
      [false, "@test_bot Why?"],
    ]);

    const answer = sent(await post({ text: "Because.", replyToId: "99" }));
    expect(answer.priceUsd).toBe(X_PRICE.reply / 1_000_000);
    expect(sentPosts().at(-1)?.body).toContain('"in_reply_to_tweet_id":"99"');
    const left = await XRepository.replies(
      { show: XReplyFilter.OPEN, page: 1 },
      logger,
      t,
    );
    expect(left.success && left.data.items.map(({ id }) => id)).toEqual(["98"]);
  });

  it("answers only people who wrote to us, once each, and never after a stop", async () => {
    expect(await post({ text: "Hi", replyToId: "123" })).toBe(
      t("post.onlyToWriters"),
    );
    await mention("200", "@test_bot Nice");
    sent(await post({ text: "Thanks", replyToId: "200" }));
    const second = sent(await post({ text: "And more", replyToId: "200" }));
    expect(second.alreadySent).toBe(true);
    await mention("300", "@test_bot Hello", "60");
    await mention("301", "@test_bot stop", "60");
    expect(await post({ text: "Hi", replyToId: "300" })).toBe(
      t("post.optedOut", { handle: "reader_60" }),
    );
    expect(sentPosts()).toHaveLength(1);
  });

  it("closes and reopens a message without an answer", async () => {
    await mention("200", "@test_bot Nice");
    const total = async (): Promise<number> => {
      const list = await XRepository.replies(
        { show: XReplyFilter.OPEN, page: 1 },
        logger,
        t,
      );
      return list.success ? list.data.total : -1;
    };
    await XRepository.markDone("200", true, logger, t);
    expect(await total()).toBe(0);
    await XRepository.markDone("200", false, logger, t);
    expect(await total()).toBe(1);
  });

  it("deletes on X, throws a draft away without X, and frees the text", async () => {
    const draft = sent(await post({ text: "Draft", send: false }));
    await XRepository.remove(draft.post.id, logger, t);
    expect(calls).toHaveLength(0);
    const first = sent(await post({ text: "Gone" }));
    const removed = await XRepository.remove(first.post.id, logger, t);
    expect(removed.success && removed.data.wasPublic).toBe(true);
    expect(calls.at(-1)?.method).toBe("DELETE");
    const second = sent(await post({ text: "Gone" }));
    expect(second.post.id).not.toBe(first.post.id);
  });
});

describe("x text rules", () => {
  it("counts like X", () => {
    expect(countCharacters("Hello")).toBe(5);
    expect(countCharacters("Größe")).toBe(5);
    expect(countCharacters("日本")).toBe(4);
    expect(countCharacters("👨‍👩‍👧")).toBe(2);
    expect(countCharacters("नमस्ते")).toBe("नमस्ते".length);
    expect(countCharacters(`a https://example.com/${"x".repeat(200)}`)).toBe(
      25,
    );
    expect(countCharacters(composePost("Hi", "https://example.com"))).toBe(27);
  });

  it("knows what X bills as a link", () => {
    expect(hasLink("See example.com today")).toBe(true);
    expect(hasLink("I fixed next.js, i.e. one file.")).toBe(false);
    expect(hasLink("It broke.Then it worked")).toBe(true);
    expect(postPrice("Plain", false)).toBe(X_PRICE.post);
    expect(postPrice("https://example.com", false)).toBe(X_PRICE.postWithLink);
    expect(postPrice("https://example.com", true)).toBe(X_PRICE.reply);
  });

  it("recognises a stop, not a sentence with the word", () => {
    expect(isOptOut("@test_bot STOP!")).toBe(true);
    expect(isOptOut("@test_bot please stop")).toBe(true);
    expect(isOptOut("@test_bot why did it stop working?")).toBe(false);
  });

  it("finds a post again after X rewrote it", () => {
    expect(postFingerprint("@reader A &amp; B\n\nhttps://t.co/x")).toBe(
      postFingerprint(composePost("A & B", "https://example.com/a")),
    );
  });
});
