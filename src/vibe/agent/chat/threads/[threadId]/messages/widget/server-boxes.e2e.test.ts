/**
 * E2E: after a reload the result boxes of a folded answer stand in the page
 * with its text, and nothing moves when their code arrives.
 */
import { readFile } from "node:fs/promises";

import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import { CORTEX_READ_ALIAS } from "next-vibe/agent/cortex/constants";
import { RUN_CODE_ALIAS } from "next-vibe/agent/tools/run-code/constants";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { WidgetData } from "next-vibe/core/utils/json";
import { db } from "next-vibe/database";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import type { Page } from "playwright";
import sharp from "sharp";
import { describe, expect } from "vitest";

import { ChatModelId } from "../../../../../ai-stream/models";
import { IMAGE_GEN_ALIAS } from "../../../../../media/image-generation/constants";
import { MUSIC_GEN_ALIAS } from "../../../../../media/music-generation/constants";
import { VIDEO_GEN_ALIAS } from "../../../../../media/video-generation/constants";
import { chatMessages } from "../../../../db";
import { ChatMessageRole } from "../../../../enum";
import {
  acceptPublicRules,
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  seedMessage,
  seedPublicChatConsent,
  seedThread,
  seedThreadFile,
  signInAs,
  suppressOnboarding,
} from "../../../../testing/e2e-seed";

const rootFolderId = DefaultFolderId.PRIVATE;
const QUESTION = "Make me four things";
const ANSWER = "All four are ready below the harbor wall.";
const LOCALES = ["en-US", "de-DE", "pl-PL", "hi-IN"] as const;
const BOXES = 4;
const WATCHED_MS = 7000;
/** 160 x 90, less than a second. */
const TINY_WEBM = Buffer.from(
  "GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQJChYECGFOAZwEAAAAAAAI+EU2bdLpNu4tTq4QVSalmU6yBoU27i1OrhBZUrmtTrIHWTbuMU6uEElTDZ1OsggEyTbuMU6uEHFO7a1OsggIo7AEAAAAAAABZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVSalmsCrXsYMPQkBNgIxMYXZmNjMuMS4xMDJXQYxMYXZmNjMuMS4xMDJEiYhAeQAAAAAAABZUrmvXrgEAAAAAAABO14EBc8WIp5jEr7BK3JCcgQAitZyDdW5kiIEAhoVWX1ZQOIOBASPjg4QL68IA4JCwgaC6gVqagQJVsIRVuYEBVe6BAOwBAAAAAAAAAgAAElTDZ/pzc59jwIBnyJlFo4dFTkNPREVSRIeMTGF2ZjYzLjEuMTAyc3PVY8CLY8WIp5jEr7BK3JBnyKBFo4dFTkNPREVSRIeTTGF2YzYzLjEuMTAyIGxpYnZweGfIoUWjiERVUkFUSU9ORIeTMDA6MDA6MDAuNDAwMDAwMDAwAB9DtnXy54EAo9OBAACAsAUAnQEqoABaAABHCIWFiIWEiAICAnWqAgZ5laYaqk13EOqpNdxDqqTXcQ6qk13EOqpNdxDeAP7/jeT//bQP/20D/9tA/+2gf43m81qxAKOYgQDIABECAAEQEAAYABhYL/QACICBAAAAHFO7a5G7j7OBALeK94EB8YIBsfCBAw==",
  "base64",
);

/** One answer: a picture, a file through execute-tool, a video and a song. */
async function seedAnswer(
  owner: E2EAccount,
  threadId: string,
  more: { toolName: string; args: WidgetData; result: WidgetData }[] = [],
): Promise<() => Promise<void>> {
  const picture = await seedThreadFile(owner, threadId, {
    name: "harbor.png",
    mimeType: "image/png",
    bytes: await sharp({
      create: { width: 960, height: 540, channels: 3, background: "#336699" },
    })
      .png()
      .toBuffer(),
  });
  const video = await seedThreadFile(owner, threadId, {
    name: "waves.webm",
    mimeType: "video/webm",
    bytes: TINY_WEBM,
  });
  const song = await seedThreadFile(owner, threadId, {
    name: "waltz.mp3",
    mimeType: "audio/mpeg",
    bytes: await readFile("public/voice-samples/alibaba/aiden-en.mp3"),
  });
  const calls: { toolName: string; args: WidgetData; result: WidgetData }[] = [
    {
      toolName: IMAGE_GEN_ALIAS,
      args: { prompt: "A quiet harbor", model: "chroma" },
      result: {
        imageUrl: picture.url,
        creditCost: 2,
        width: 960,
        height: 540,
      },
    },
    {
      toolName: EXECUTE_TOOL_ALIAS,
      args: { toolName: RUN_CODE_ALIAS, input: { code: "print(1)" } },
      result: {
        result: {
          ok: true,
          stdout: "1",
          stderr: "",
          error: null,
          outputFiles: [
            {
              path: "/documents/exports/lamps.csv",
              size: 300,
              mimeType: "text/csv",
              created: true,
              downloadUrl: picture.url,
            },
          ],
          notes: [],
          cpuSeconds: 1,
          wallMs: 900,
        },
      },
    },
    {
      toolName: VIDEO_GEN_ALIAS,
      args: { prompt: "Waves", aspectRatio: "16:9" },
      result: { videoUrl: video.url, creditCost: 20, durationSeconds: 5 },
    },
    {
      toolName: MUSIC_GEN_ALIAS,
      args: { prompt: "A slow waltz" },
      result: { audioUrl: song.url, creditCost: 9, durationSeconds: 30 },
    },
  ];
  const start = Date.now() - 60_000;
  const sequenceId = crypto.randomUUID();
  let parentId = await seedMessage(owner, threadId, QUESTION);
  const rows: (typeof chatMessages.$inferInsert)[] = [];
  for (const [index, call] of [...calls, ...more, null].entries()) {
    const id = crypto.randomUUID();
    const at = new Date(start + index * 2000);
    rows.push({
      id,
      threadId,
      parentId,
      sequenceId,
      role: call ? ChatMessageRole.TOOL : ChatMessageRole.ASSISTANT,
      isAI: true,
      model: ChatModelId.UNCENSORED_LM_V1_2,
      content: call ? null : ANSWER,
      metadata: call
        ? {
            toolCall: {
              ...call,
              toolCallId: `call_${id}`,
              status: "completed",
              executionTime: 1500,
            },
          }
        : {},
      createdAt: at,
      updatedAt: at,
    });
    parentId = id;
  }
  await db.insert(chatMessages).values(rows);
  return async () => {
    await Promise.all([picture, video, song].map((file) => file.remove()));
  };
}

interface Frame {
  at: number;
  boxes: number;
  /**
   * The folded row, every box and the answer: how far below the question.
   * The list as a whole slides in, which moves nothing inside it.
   */
  tops: string;
  row: string;
}

/** Writes down what stands where, whenever a frame differs from the last. */
async function watchFrames(page: Page): Promise<void> {
  await page.addInitScript(({ answer, question }) => {
    const frames: Frame[] = [];
    Object.assign(globalThis, { __frames: frames });
    const look = (): void => {
      const leaves = [
        ...document.querySelectorAll("#chat-messages-container *"),
      ].filter((element) => element.childElementCount === 0);
      const text = leaves.find((element) => element.textContent === answer);
      const asked = leaves.find((element) => element.textContent === question);
      // Without a height it is in the page and not on the screen.
      if (text && asked && text.getBoundingClientRect().height > 0) {
        const start = asked.getBoundingClientRect().top;
        const row = document.querySelector('[data-testid="steps-summary"]');
        const parts = [
          ...document.querySelectorAll(
            '#chat-messages-container :is(img[alt="A quiet harbor"], video, audio, [data-testid="file-result-download"])',
          ),
        ];
        const frame = {
          at: Math.round(performance.now()),
          boxes: parts.length,
          tops: [row, ...parts, text]
            .map((element) =>
              Math.round(
                (element?.getBoundingClientRect().top ?? 0) - start,
              ),
            )
            .join(" "),
          row: row?.textContent ?? "",
        };
        const last = frames.at(-1);
        if (
          last?.boxes !== frame.boxes ||
          last.tops !== frame.tops ||
          last.row !== frame.row
        ) {
          frames.push(frame);
        }
      }
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  }, { answer: ANSWER, question: QUESTION });
}

describe("E2E: result boxes come with the text", () => {
  const e2e = useE2E("chat/server-boxes");
  // High enough that the chat needs no scrolling: a moved pixel is a jump.
  for (const width of [1280, 390]) {
    e2e.it(
      `nothing moves after a reload (${width})`,
      async (fixtures) => {
        const { baseUrl, cleanup, context, page, uniqueEmail } = fixtures;
        const owner = await createE2EUser(uniqueEmail(`boxes${width}`));
        cleanup(() => deleteE2EUser(owner));
        await seedPublicChatConsent(owner);
        await page.setViewportSize({ width, height: 2600 });
        await suppressOnboarding(context);
        await signInAs(fixtures, owner);
        const threadId = await seedThread(owner, {
          rootFolderId,
          title: "Four things",
        });
        cleanup(await seedAnswer(owner, threadId));
        const errors: string[] = [];
        page.on("console", (message) => {
          if (/hydrat|#418|#423|#425/i.test(message.text())) {
            errors.push(message.text().slice(0, 400));
          }
        });
        await watchFrames(page);

        for (const locale of LOCALES) {
          await page.goto(
            `${baseUrl}/${locale}/threads/${rootFolderId}/${threadId}`,
            { waitUntil: "commit" },
          );
          await page
            .locator("[data-hydrated]")
            .first()
            .waitFor({ state: "attached", timeout: 90_000 });
          await page.waitForTimeout(WATCHED_MS);
          const frames = await page.evaluate(
            () => Reflect.get(globalThis, "__frames") as Frame[],
          );
          // oxlint-disable-next-line no-console -- the measurement itself
          console.log(`${locale} ${width}`, JSON.stringify(frames));
          expect(frames[0]?.boxes, `${locale}: boxes with the text`).toBe(
            BOXES,
          );
          expect(
            new Set(frames.map(({ tops }) => tops)).size,
            `${locale}: places ${JSON.stringify(frames)}`,
          ).toBe(1);
          // The code is there: the live boxes took over.
          await page
            .getByTestId("file-result-download")
            .click({ trial: true, timeout: 10_000 });
        }
        expect(errors).toEqual([]);
      },
      150_000,
    );
  }

  e2e.it("a guest gets them too, and a closed tool opens nothing", async (fixtures) => {
    const { baseUrl, cleanup, context, page, uniqueEmail } = fixtures;
    const owner = await createE2EUser(uniqueEmail("boxes-guest"));
    cleanup(() => deleteE2EUser(owner));
    await seedPublicChatConsent(owner);
    await page.setViewportSize({ width: 1280, height: 2600 });
    await suppressOnboarding(context);
    const threadId = await seedThread(owner, {
      rootFolderId: DefaultFolderId.PUBLIC,
      title: "Five things",
      published: true,
    });
    cleanup(
      await seedAnswer(owner, threadId, [
        {
          toolName: CORTEX_READ_ALIAS,
          args: { path: "/memories/secret.md" },
          result: { content: "secret" },
        },
      ]),
    );
    await watchFrames(page);
    const url = `${baseUrl}/en-US/threads/${DefaultFolderId.PUBLIC}/${threadId}`;
    await page.goto(url);
    await acceptPublicRules(page);
    await page.goto(url, { waitUntil: "commit" });
    await page
      .locator("[data-hydrated]")
      .first()
      .waitFor({ state: "attached", timeout: 90_000 });
    await page.waitForTimeout(WATCHED_MS);
    const frames = await page.evaluate(
      () => Reflect.get(globalThis, "__frames") as Frame[],
    );
    expect(frames[0]?.boxes, JSON.stringify(frames)).toBe(BOXES);
    expect(new Set(frames.map(({ tops }) => tops)).size).toBe(1);
    expect(await page.content()).not.toContain("secret");

    await page.getByTestId("steps-summary").click();
    const closed = page.getByText(CORTEX_READ_ALIAS, { exact: true });
    await closed.waitFor();
    expect(
      await closed.evaluate((name) =>
        Boolean(name.closest("[aria-expanded], [aria-controls]")),
      ),
    ).toBe(false);
  }, 150_000);
});
