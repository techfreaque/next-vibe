/**
 * A chat becomes a picture in the browser, in every engine, with nothing sent to
 * a server: whole messages, the chosen ones, of the branch that is shown.
 * SHARE_PICTURE_DIR keeps the pictures and the screens, E2E_ENGINES picks the
 * engines, E2E_WEBKIT the WebKit to start.
 */
import { join } from "node:path";

import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  E2E_LOCALE,
  E2E_TEST_TIMEOUT_MS,
  resolveE2EBaseUrl,
} from "next-vibe/tooling/testing/e2e/config";
import { launchTestBrowser, useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { THEME_COOKIE_NAME } from "next-vibe/ui/components/theme-preference";
import { protectTestBrowserContext } from "next-vibe/tooling/testing/production-guard.mjs";
import {
  type Browser,
  devices,
  type Download,
  firefox,
  type Locator,
  type Page,
  webkit,
} from "playwright";
import { afterAll, describe, expect, it } from "vitest";

import { ChatModelId } from "../../../../../../ai-stream/models";
import {
  ChatMessageRole,
  ThreadStatus,
  ThreadStreamingState,
  ViewMode,
  type ViewModeValue,
} from "../../../../../enum";
import {
  createE2EUser,
  deleteE2EUser,
  seedMessage,
  seedPublicChatConsent,
  seedThread,
  seedThreadFile,
  signInAs,
  suppressOnboarding,
} from "../../../../../testing/e2e-seed";
import { scopedTranslation as foldersTranslation } from "../../../../../folders/[rootFolderId]/i18n";
import { scopedTranslation as threadsTranslation } from "../../../../i18n";
import { scopedTranslation } from "./i18n";
import { PICTURE_RATIO, PICTURE_WIDTH } from "./layout";

const { t } = scopedTranslation.scopedT(E2E_LOCALE);
const { t: threadsText } = threadsTranslation.scopedT(E2E_LOCALE);
const { t: foldersText } = foldersTranslation.scopedT(E2E_LOCALE);
const picturesDir = process.env["SHARE_PICTURE_DIR"];
const engines = (process.env["E2E_ENGINES"] ?? "chromium").split(",");
const phone = { ...devices["iPhone 13"], viewport: { width: 390, height: 844 } };

const THREAD_TITLE = "Chat to share";
const ATTACHMENT = join(process.cwd(), "public", "images", "icon-512.png");

const LONG_ANSWER = `The short version: **sleep debt is real**, but you cannot pay it back one to one.

## What happens after one bad night

- Reaction time drops by about a third
- You feel hungrier, mostly for sugar
- Judging your own state gets *less* reliable

## What helps

1. Go to bed one hour earlier for three nights
2. Get daylight within 30 minutes of waking
3. Keep the wake-up time fixed, also on weekends

> A single long lie-in helps with tiredness, not with attention.

${Array.from({ length: 14 }, (...[, index]) => `Paragraph ${index + 1} goes deeper into one study. It compares people who slept six hours with people who slept eight, and it finds that the first group stops noticing how tired it is after about ten days.`).join("\n\n")}

The last line of the answer.`;

const CASES = {
  short: {
    question: "Is a tomato a fruit?",
    answer:
      "Botanically yes, it is a berry. In the kitchen it is a vegetable. Both are right.",
  },
  long: {
    question: "I slept four hours. Can I make up for it at the weekend?",
    answer: LONG_ANSWER,
  },
  code: {
    question: "Write a TypeScript function that groups an array by a key",
    answer: `This keeps the types of the items:

\`\`\`typescript
export function groupBy<T, K extends string>(items: readonly T[], keyOf: (item: T) => K): Map<K, T[]> {
  const groups = new Map<K, T[]>();
  for (const item of items) {
    const key = keyOf(item);
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return groups;
}
\`\`\`

Call it with \`groupBy(users, (user) => user.role)\`.`,
  },
  script: {
    question: "Show me a long script",
    answer: `\`\`\`python
${Array.from({ length: 40 }, (...[, index]) => `total_${index + 1} = add(${index}, ${index + 1})`).join("\n")}
\`\`\``,
  },
  table: {
    question: "Compare espresso, filter and cold brew",
    answer: `| Method | Time | Caffeine | Taste |
| --- | --- | --- | --- |
| Espresso | 30 seconds | 63 mg per shot | Strong, thick |
| Filter | 4 minutes | 95 mg per cup | Clear, light |
| Cold brew | 12 to 18 hours | 150 mg per glass | Mild, sweet |

**Filter** is the easiest to repeat every morning.`,
  },
  hindi: {
    question: "चाय और कॉफ़ी में से सुबह क्या बेहतर है?",
    answer: `दोनों ठीक हैं, फ़र्क **कैफ़ीन की मात्रा** का है।

- चाय में लगभग 40 मिलीग्राम कैफ़ीन होती है
- कॉफ़ी में लगभग 95 मिलीग्राम

अगर आपको नींद की दिक्कत है, तो दोपहर के बाद चाय चुनें।`,
  },
  words: {
    question: "Longest German word? 🇩🇪",
    answer: `**Rindfleischetikettierungsüberwachungsaufgabenübertragungsgesetz** 🐄📋

It was a real law until 2013. An even longer one is Grundstücksverkehrsgenehmigungszuständigkeitsübertragungsverordnung 😅

A family fits in one emoji: 👩‍👩‍👧‍👦 https://example.com/a/very/long/address/that/never/ends/and/has/no/spaces/at/all`,
  },
  image: {
    question: "Draw a lamp",
    answer: "![A lamp](/images/icon-512.png)\n\nHere it is.",
  },
} as const;
type CaseName = keyof typeof CASES;

interface Row {
  id: string;
  parentId: string | null;
  role: typeof ChatMessageRole.USER | typeof ChatMessageRole.ASSISTANT;
  content: string;
  metadata?: object;
}

/** Questions and answers in turn, each below the one before. */
function conversation(turns: readonly (readonly [string, string])[]): Row[] {
  const rows: Row[] = [];
  for (const [question, answer] of turns) {
    for (const [role, content] of [
      [ChatMessageRole.USER, question],
      [ChatMessageRole.ASSISTANT, answer],
    ] as const) {
      rows.push({
        id: crypto.randomUUID(),
        parentId: rows.at(-1)?.id ?? null,
        role,
        content,
      });
    }
  }
  return rows;
}
const cases = (...names: CaseName[]): Row[] =>
  conversation(names.map((name) => [CASES[name].question, CASES[name].answer]));
/** Every kind of answer, again and again, each with its number. */
const giant = (messages: number): Row[] => {
  const kinds = Object.values(CASES);
  return conversation(
    Array.from({ length: messages / 2 }, (...[, index]) => {
      const { question, answer } = kinds[index % kinds.length];
      return [`${index + 1}. ${question}`, answer];
    }),
  );
};

async function openChat(
  browser: Browser,
  rows: readonly Row[],
  options: {
    dark?: boolean;
    desktop?: boolean;
    locale?: CountryLanguage;
    viewMode?: typeof ViewModeValue;
    sharesButRefusesCopy?: boolean;
    isStreaming?: boolean;
  } = {},
): Promise<Page> {
  const baseURL = resolveE2EBaseUrl();
  expect(baseURL).toBeTruthy();
  const { isMobile, ...touch } = phone;
  const context = await browser.newContext({
    ...(options.desktop
      ? {
          // Headless Chromium names itself, and a bot gets no guest session.
          ...(browser.browserType().name() === "chromium" &&
            devices["Desktop Chrome"]),
          viewport: { width: 1920, height: 1080 },
        }
      : browser.browserType().name() === "firefox"
        ? touch
        : { ...touch, isMobile }),
    baseURL: baseURL ?? undefined,
    colorScheme: options.dark ? "dark" : "light",
    serviceWorkers: "block",
  });
  // The first page after an edit waits for the dev server to build it.
  context.setDefaultTimeout(E2E_TEST_TIMEOUT_MS / 2);
  await protectTestBrowserContext(context);
  await suppressOnboarding(context);
  if (options.sharesButRefusesCopy) {
    // On every load: the dev server may reload the page after an edit.
    await context.addInitScript(() => {
      Object.assign(navigator, {
        canShare: () => true,
        share: ({ files }: { files: File[] }) => {
          document.title = `shared ${files.map(({ type, name }) => `${type} ${name}`).join()}`;
          return Promise.resolve();
        },
      });
      Object.defineProperty(navigator, "clipboard", {
        value: {
          write: () =>
            Promise.reject(new DOMException("no", "NotAllowedError")),
        },
      });
    });
  }
  const threadId = crypto.randomUUID();
  const start = Date.now() - rows.length * 1000;
  const messages = Object.fromEntries(
    rows.map((row, index) => {
      const at = new Date(start + index * 1000).toISOString();
      const isAI = row.role === ChatMessageRole.ASSISTANT;
      return [
        row.id,
        {
          threadId,
          sequenceId: null,
          authorId: "incognito",
          metadata: {},
          createdAt: at,
          updatedAt: at,
          isAI,
          model: isAI ? ChatModelId.CLAUDE_OPUS_5_6 : null,
          ...row,
        },
      ];
    }),
  );
  const at = new Date(start).toISOString();
  const page = await context.newPage();
  // A bare page: no app code runs before the chat is in place.
  await page.goto("/robots.txt");
  await page.evaluate(
    (entries) => {
      for (const [key, value] of Object.entries(entries)) {
        // oxlint-disable-next-line restricted/no-browser-globals -- seeds the isolated browser profile
        localStorage.setItem(key, value);
      }
    },
    {
      [THEME_COOKIE_NAME]: options.dark ? "dark" : "light",
      "chat-settings-v5": JSON.stringify({
        viewMode: options.viewMode ?? ViewMode.LINEAR,
      }),
      incognito_threads: JSON.stringify({
        [threadId]: {
          id: threadId,
          userId: "incognito",
          title: THREAD_TITLE,
          rootFolderId: DefaultFolderId.INCOGNITO,
          folderId: null,
          status: ThreadStatus.ACTIVE,
          pinned: false,
          archived: false,
          published: false,
          tags: [],
          streamingState: ThreadStreamingState.IDLE,
          canEdit: true,
          canDelete: true,
          canPost: true,
          createdAt: at,
          updatedAt: at,
        },
      }),
      incognito_messages: JSON.stringify(messages),
    },
  );
  await page.goto(
    `/${options.locale ?? E2E_LOCALE}/threads/${DefaultFolderId.INCOGNITO}/${threadId}`,
  );
  return page;
}

/** The door at an answer. */
async function openFromAnswer(
  page: Page,
  turn = 0,
  text: typeof t = t,
): Promise<void> {
  const action = page.getByRole("button", { name: text("title") }).nth(turn);
  await action.waitFor({ state: "attached" });
  await action.click();
  await ready(page, text);
}

/** The door in the menu of the thread in the side bar. */
async function openFromThread(page: Page, name: string): Promise<void> {
  const row = page.getByRole("link", { name: THREAD_TITLE }).first();
  const item = page.getByRole("menuitem", { name: t("title") });
  await page
    .getByRole("button", { name: t("title") })
    .first()
    .waitFor({ state: "attached" });
  // On a phone the side bar starts closed.
  if ((page.viewportSize()?.width ?? 0) < 768) {
    await page.locator("[data-tour=sidebar-toggle]").click();
  }
  await row.waitFor();
  const menu = page
    .getByRole("button", { name: threadsText("widget.actions.menu") })
    // The same menu, as a shared chat names it.
    .or(
      page.getByRole("button", { name: foldersText("widget.folderList.menu") }),
    )
    .filter({ visible: true })
    .first();
  // The button shows on hover. While the page starts, the side bar takes its
  // list from the server once more, which closes a menu that is open.
  for (let attempt = 0; attempt < 30 && !(await item.isVisible()); attempt++) {
    await page.mouse.move(800, 10);
    await row.hover();
    if (await menu.isVisible()) {
      await menu.click();
    }
    await page.waitForTimeout(400);
  }
  await item.waitFor();
  await screenshot(page, `${name}-menu`);
  await item.click();
  await ready(page);
}

/**
 * Other people's edits make the shared dev server reload open pages. A step the
 * page was reloaded under starts again; every other failure counts at once.
 */
async function undisturbed(
  page: Page,
  step: () => Promise<void>,
  repeats = 3,
): Promise<void> {
  let reloaded = false;
  const onLoad = (): void => {
    reloaded = true;
  };
  page.on("domcontentloaded", onLoad);
  try {
    await step();
  } catch (error) {
    if (!reloaded || repeats === 0) {
      // oxlint-disable-next-line restricted/restricted-syntax -- the test runner needs the original failure
      throw error;
    }
    await undisturbed(page, step, repeats - 1);
  } finally {
    page.off("domcontentloaded", onLoad);
  }
}

const dialogOf = (page: Page): Locator => page.getByRole("dialog");
const switchesOf = (page: Page): Locator =>
  page.frameLocator("[role=dialog] iframe").first().getByRole("switch");

async function ready(page: Page, text: typeof t = t): Promise<void> {
  // A change first takes the last picture away, then hands out the new one.
  await page.waitForTimeout(150);
  await dialogOf(page)
    .getByRole("button", { name: text("save"), disabled: false })
    .waitFor({ timeout: E2E_TEST_TIMEOUT_MS });
}

async function screenshot(page: Page, name: string): Promise<void> {
  if (picturesDir) {
    await page.screenshot({ path: join(picturesDir, `${name}.png`) });
  }
}

interface Saved {
  width: number;
  height: number;
  bytes: number;
}

/** Saves like a person does and returns the size of every file. */
async function save(page: Page, name: string, files = 1): Promise<Saved[]> {
  const downloads: Download[] = [];
  const onDownload = (download: Download): void => {
    downloads.push(download);
  };
  page.on("download", onDownload);
  await dialogOf(page)
    .getByRole("button", { name: t("save") })
    .click();
  for (let wait = 0; downloads.length < files && wait < 100; wait++) {
    await page.waitForTimeout(200);
  }
  expect(downloads).toHaveLength(files);
  page.off("download", onDownload);
  return Promise.all(
    downloads.map(async (download, index) => {
      const path = picturesDir
        ? join(picturesDir, `${name}${files > 1 ? `-${index + 1}` : ""}.png`)
        : join(process.cwd(), ".tmp", "e2e", `${crypto.randomUUID()}.png`);
      await download.saveAs(path);
      const bytes = Buffer.from(await Bun.file(path).arrayBuffer());
      if (!picturesDir) {
        await Bun.file(path).delete();
      }
      return {
        width: bytes.readUInt32BE(16),
        height: bytes.readUInt32BE(20),
        bytes: bytes.length,
      };
    }),
  );
}

/** Height of the chosen messages in the preview, in pixels of the picture. */
async function chosenHeight(page: Page): Promise<number> {
  const heights = await switchesOf(page).evaluateAll((elements) =>
    elements
      .filter((element) => element.getAttribute("aria-checked") === "true")
      .map((element) => element.getBoundingClientRect().height),
  );
  return heights.reduce((sum, height) => sum + height, 0) * PICTURE_RATIO;
}

const states = (page: Page): Promise<boolean[]> =>
  switchesOf(page).evaluateAll((elements) =>
    elements.map((element) => element.getAttribute("aria-checked") === "true"),
  );

for (const engine of engines) {
  describe(`share a chat as a picture in ${engine}`, () => {
    let started: Promise<Browser> | undefined;
    const launch = (): Promise<Browser> =>
      (started ??=
        engine === "webkit"
          ? webkit.launch({ executablePath: process.env["E2E_WEBKIT"] })
          : engine === "firefox"
            ? firefox.launch()
            : launchTestBrowser());
    afterAll(async () => {
      await (await started)?.close();
    });
    const run = async (
      rows: readonly Row[],
      options: Parameters<typeof openChat>[2],
      step: (page: Page) => Promise<void>,
    ): Promise<void> => {
      const page = await openChat(await launch(), rows, options);
      await undisturbed(page, () => step(page));
      await page.context().close();
    };

    it.each(Object.keys(CASES).filter((name): name is CaseName => name in CASES))(
      "an answer and its question are whole: %s",
      async (name) => {
        const dark = name === "table" || name === "code";
        await run(cases("short", name), { dark }, async (page) => {
          const sent: string[] = [];
          page.on("request", (request) => {
            if (request.method() !== "GET") {
              sent.push(request.postData() ?? "");
            }
          });
          await openFromAnswer(page, 1);
          await screenshot(page, `${engine}-phone-${name}`);
          await expect(states(page)).resolves.toEqual([
            false,
            false,
            true,
            true,
          ]);
          const [picture] = await save(page, `${engine}-${name}`);
          expect(picture.width).toBe(
            Math.round(PICTURE_WIDTH * PICTURE_RATIO),
          );
          // All of it, and only the edge above and below more.
          const expected = await chosenHeight(page);
          expect(picture.height).toBeGreaterThanOrEqual(expected - 4);
          expect(picture.height).toBeLessThan(expected + 60);
          // Nothing of the chat goes out while the picture is made or saved.
          expect(sent.join("\n")).not.toContain(CASES[name].question);
        });
      },
      E2E_TEST_TIMEOUT_MS,
    );

    it(
      "starts from the thread with what is on screen, and every message can go and come back",
      async () => {
        await run(giant(60), { desktop: true }, async (page) => {
          const visible = (): Promise<number> =>
            page.locator("[data-chat-message-ids]").evaluateAll(
              (elements) =>
                elements.filter((element) => {
                  const box = element.getBoundingClientRect();
                  return box.bottom > 110 && box.top < window.innerHeight - 220;
                }).length,
            );
          const list = page.locator("#chat-messages-container");
          await list.waitFor();
          await page.locator("[data-chat-message-ids]").nth(30).waitFor();
          await page
            .locator("[data-chat-message-ids]")
            .nth(30)
            .scrollIntoViewIfNeeded();
          const onScreen = await visible();
          await openFromThread(page, `${engine}-desktop`);
          await screenshot(page, `${engine}-desktop-thread`);
          const before = await states(page);
          const chosen = before.filter(Boolean).length;
          expect(Math.abs(chosen - onScreen)).toBeLessThanOrEqual(1);
          // They stand together in the middle of the thread.
          expect(before[0]).toBe(false);
          expect(before.at(-1)).toBe(false);

          // By mouse and by keyboard, also outside the first choice.
          const first = before.indexOf(true);
          await switchesOf(page).nth(first).click();
          await ready(page);
          await switchesOf(page).nth(first - 2).focus();
          await page.keyboard.press("Space");
          await ready(page);
          const after = await states(page);
          expect(after[first]).toBe(false);
          expect(after[first - 2]).toBe(true);
          await screenshot(page, `${engine}-desktop-toggled`);
          const [picture] = await save(page, `${engine}-toggled`);
          expect(picture.height).toBeGreaterThanOrEqual(
            (await chosenHeight(page)) - 4,
          );
          await dialogOf(page)
            .getByRole("button", { name: t("quick.screen") })
            .click();
          await expect(states(page)).resolves.toEqual(before);
        });
      },
      E2E_TEST_TIMEOUT_MS * 2,
    );

    it(
      "holds a long chat in several pictures and loses no message",
      async () => {
        const rows = giant(120);
        await run(rows, { desktop: true, dark: true }, async (page) => {
          await openFromThread(page, `${engine}-giant`);
          const all = dialogOf(page).getByRole("button", {
            name: t("quick.all", { count: String(rows.length) }),
          });
          const above = page
            .frameLocator("[role=dialog] iframe")
            .first()
            .getByRole("button", { name: t("above"), disabled: false });
          // The chat loads a part at a time, and so does the dialog.
          while (!(await all.isVisible())) {
            await above.click();
            await page.waitForTimeout(150);
          }
          // The preview stays short, whatever is chosen.
          const shown = await switchesOf(page).count();
          expect(shown).toBeLessThan(61);
          await all.click();
          await ready(page);
          await expect(switchesOf(page).count()).resolves.toBe(shown);
          const status = await dialogOf(page)
            .locator("[aria-live=polite]")
            .innerText();
          const count = Number(/\d+/.exec(status)?.[0]);
          expect(count).toBeGreaterThan(1);
          await screenshot(page, `${engine}-desktop-giant`);
          const pictures = await save(page, `${engine}-giant`, count);
          for (const { height, bytes } of pictures) {
            expect(height).toBeLessThanOrEqual(32_767);
            expect(bytes).toBeGreaterThan(100_000);
          }
        });
      },
      E2E_TEST_TIMEOUT_MS * 3,
    );

    it(
      "keeps to the branch that is shown",
      async () => {
        const [question, shown] = cases("short");
        const hidden: Row = {
          ...shown,
          id: crypto.randomUUID(),
          content: "Answer of the other branch",
        };
        await run([question, hidden, shown], {}, async (page) => {
          await openFromAnswer(page);
          await expect(states(page)).resolves.toEqual([true, true]);
          const text = await page
            .frameLocator("[role=dialog] iframe")
            .first()
            .locator("body")
            .innerText();
          expect(text).toContain("Botanically yes");
          expect(text).not.toContain("other branch");
        });
      },
      E2E_TEST_TIMEOUT_MS,
    );

    it(
      "leaves the answer out that is still written, and files until they are chosen",
      async () => {
        const image = Buffer.from(
          await Bun.file(ATTACHMENT).arrayBuffer(),
        ).toString("base64");
        const [question, answer, next, running] = cases("short", "long");
        await run(
          [
            {
              ...question,
              metadata: {
                attachments: [
                  {
                    id: crypto.randomUUID(),
                    url: "",
                    data: image,
                    filename: "private-name.png",
                    mimeType: "image/png",
                    size: 100,
                  },
                ],
              },
            },
            answer,
            next,
            { ...running, metadata: { isStreaming: true } },
          ],
          {},
          async (page) => {
            await openFromAnswer(page);
            await expect(states(page)).resolves.toHaveLength(3);
            const frame = page.frameLocator("[role=dialog] iframe").first();
            const images = frame.locator("img[alt='']");
            await expect(images.count()).resolves.toBe(0);
            await page.getByRole("switch", { name: t("attachments") }).click();
            await images.waitFor();
            await ready(page);
            await expect(frame.locator("body").innerText()).resolves.not.toContain(
              "private-name",
            );
            await screenshot(page, `${engine}-phone-attachment`);
            await save(page, `${engine}-attachment`);
            // Nothing chosen: nothing to save.
            for (const toggle of [0, 1]) {
              await switchesOf(page).nth(toggle).click();
            }
            await dialogOf(page).getByText(t("none")).waitFor();
            await expect(
              dialogOf(page)
                .getByRole("button", { name: t("save") })
                .isDisabled(),
            ).resolves.toBe(true);
          },
        );
      },
      E2E_TEST_TIMEOUT_MS,
    );

    it(
      "hands the file to the share sheet and says when copying is refused",
      async () => {
        const locale = "de-DE";
        const { t: german } = scopedTranslation.scopedT(locale);
        await run(
          cases("code"),
          { locale, sharesButRefusesCopy: true },
          async (page) => {
            await openFromAnswer(page, 0, german);
            await dialogOf(page)
              .getByRole("button", { name: german("share"), exact: true })
              .click();
            await page.waitForFunction(
              () => document.title === "shared image/png unbottled.ai.png",
            );
            await dialogOf(page)
              .getByRole("button", { name: german("copy") })
              .click();
            await dialogOf(page).getByText(german("failed.copy")).waitFor();
            await screenshot(page, `${engine}-phone-refused-de`);
            await page.keyboard.press("Escape");
            await dialogOf(page).waitFor({ state: "hidden" });
          },
        );
      },
      E2E_TEST_TIMEOUT_MS,
    );

    it.each([ViewMode.LINEAR, ViewMode.THREADED, ViewMode.FLAT])(
      "opens from both doors on a phone and on a desktop: %s",
      async (viewMode) => {
        for (const desktop of [false, true]) {
          const name = `${engine}-${viewMode.split(".").at(-1)}-${desktop ? "desktop" : "phone"}`;
          await run(
            cases("short", "table"),
            { desktop, viewMode, dark: desktop },
            async (page) => {
              await openFromAnswer(page, 1);
              await expect(states(page)).resolves.toEqual([
                false,
                false,
                true,
                true,
              ]);
              const box = await dialogOf(page).boundingBox();
              const viewport = page.viewportSize();
              expect(box && viewport && box.height <= viewport.height).toBe(
                true,
              );
              await screenshot(page, `${name}-answer`);
              await page.keyboard.press("Escape");
              await dialogOf(page).waitFor({ state: "hidden" });
              await openFromThread(page, name);
              await expect(states(page)).resolves.toContain(true);
              await screenshot(page, `${name}-thread`);
            },
          );
        }
      },
      E2E_TEST_TIMEOUT_MS * 2,
    );
  });
}

describe("share a chat of the server as a picture", () => {
  const e2e = useE2E("agent/chat/share-picture");
  for (const rootFolderId of [
    DefaultFolderId.PRIVATE,
    DefaultFolderId.SHARED,
    DefaultFolderId.PUBLIC,
  ] as const) {
  e2e.it(`${rootFolderId}`, async (fixture) => {
    const { page, context, gotoReady, uniqueEmail, cleanup } = fixture;
    const owner = await createE2EUser(uniqueEmail(`picture-${rootFolderId}`));
    cleanup(() => deleteE2EUser(owner));
    await seedPublicChatConsent(owner);
    const threadId = await seedThread(owner, {
      rootFolderId,
      title: THREAD_TITLE,
      published: rootFolderId === DefaultFolderId.PUBLIC,
    });
    const file = await seedThreadFile(owner, threadId, {
      name: "private-name.png",
      mimeType: "image/png",
      bytes: Buffer.from(await Bun.file(ATTACHMENT).arrayBuffer()),
    });
    cleanup(() => file.remove());
    const turns = 40;
    let parentId: string | undefined;
    for (let turn = 1; turn <= turns; turn++) {
      const question: string = await seedMessage(
        owner,
        threadId,
        `Question ${turn}`,
        { parentId, attachment: turn === turns ? file : undefined },
      );
      if (turn === turns / 2) {
        await seedMessage(owner, threadId, "Answer of the other branch", {
          parentId: question,
          role: ChatMessageRole.ASSISTANT,
        });
      }
      parentId = await seedMessage(
        owner,
        threadId,
        `<think>Thought ${turn}</think>\n\nAnswer ${turn}`,
        { parentId: question, role: ChatMessageRole.ASSISTANT },
      );
    }
    await suppressOnboarding(context);
    await page.setViewportSize({ width: 1440, height: 900 });
    await signInAs(fixture, owner);
    await gotoReady(`/threads/${rootFolderId}/${threadId}`, async () => {
      await page.getByText(`Answer ${turns}`, { exact: true }).first().waitFor();
    });
    await openFromThread(page, `server-${rootFolderId}`);

    const frame = page.frameLocator("[role=dialog] iframe").first();
    await page.getByRole("switch", { name: t("attachments") }).click();
    await frame.locator("img[alt='']").waitFor();
    const all = dialogOf(page).getByRole("button", {
      name: t("quick.all", { count: String(turns * 2) }),
    });
    for (let step = 0; step < 20 && !(await all.isVisible()); step++) {
      await frame
        .getByRole("button", { name: t("above"), disabled: false })
        .click();
      await page.waitForTimeout(300);
    }
    await all.click();
    const isPublic = rootFolderId === DefaultFolderId.PUBLIC;
    const address = page.getByRole("switch", { name: t("thread") });
    await expect(address.count()).resolves.toBe(isPublic ? 1 : 0);
    if (isPublic) {
      await address.click();
    }
    await ready(page);
    await screenshot(page, `server-${rootFolderId}`);
    const text = await frame.locator("body").innerText();
    expect(text).not.toContain("other branch");
    expect(text).not.toContain("private-name");
    expect(text).not.toContain(owner.publicName);
    const [picture] = await save(page, `server-${rootFolderId}-picture`);
    expect(picture.height).toBeGreaterThan(turns * 2 * 60);
  }, E2E_TEST_TIMEOUT_MS * 2);
  }
});
