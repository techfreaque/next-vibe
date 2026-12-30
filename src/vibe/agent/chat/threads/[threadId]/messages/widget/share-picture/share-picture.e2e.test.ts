/**
 * An answer becomes a picture in the browser: a PNG of the chat as on a phone, in
 * every engine, with nothing sent to a server. SHARE_PICTURE_DIR keeps the pictures
 * and the screens, E2E_ENGINES picks the engines.
 */
import { join } from "node:path";

import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  E2E_LOCALE,
  E2E_TEST_TIMEOUT_MS,
  resolveE2EBaseUrl,
} from "next-vibe/tooling/testing/e2e/config";
import { launchTestBrowser } from "next-vibe/tooling/testing/e2e/harness";
import { THEME_COOKIE_NAME } from "next-vibe/ui/components/theme-preference";
import { protectTestBrowserContext } from "next-vibe/tooling/testing/production-guard.mjs";
import { type Browser, devices, firefox, type Page, webkit } from "playwright";
import { afterAll, describe, expect, it } from "vitest";

import { ChatModelId } from "../../../../../../ai-stream/models";
import {
  ChatMessageRole,
  ThreadStatus,
  ThreadStreamingState,
  ViewMode,
  type ViewModeValue,
} from "../../../../../enum";
import { suppressOnboarding } from "../../../../../testing/e2e-seed";
import { scopedTranslation } from "./i18n";

const { t } = scopedTranslation.scopedT(E2E_LOCALE);
const picturesDir = process.env["SHARE_PICTURE_DIR"];
const engines = (process.env["E2E_ENGINES"] ?? "chromium").split(",");
/** Up to four answers, each with its picture, on one page. */
const PICTURES_TIMEOUT_MS = E2E_TEST_TIMEOUT_MS * 2;
const phone = { ...devices["iPhone 13"], viewport: { width: 390, height: 844 } };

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
const DARK_CASES: ReadonlySet<CaseName> = new Set([
  "long",
  "script",
  "table",
  "words",
]);
const isCase = (name: string): name is CaseName => name in CASES;

async function openCase(
  browser: Browser,
  names: readonly CaseName[],
  options: {
    dark?: boolean;
    desktop?: boolean;
    attachment?: string;
    locale?: CountryLanguage;
    viewMode?: typeof ViewModeValue;
    sharesButRefusesCopy?: boolean;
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
          document.title = `shared ${files[0].type} ${files[0].name}`;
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
  const at = new Date().toISOString();
  const message = {
    threadId,
    sequenceId: null,
    authorId: "incognito",
    metadata: {},
  };
  const messages: Record<string, object> = {};
  let parentId: string | null = null;
  for (const [index, name] of names.entries()) {
    const questionId = crypto.randomUUID();
    const answerId = crypto.randomUUID();
    const time = (step: number): { createdAt: string; updatedAt: string } => {
      const when = new Date(Date.parse(at) + index * 2 + step).toISOString();
      return { createdAt: when, updatedAt: when };
    };
    messages[questionId] = {
      ...message,
      ...time(0),
      id: questionId,
      parentId,
      role: ChatMessageRole.USER,
      isAI: false,
      model: null,
      content: CASES[name].question,
      metadata:
        options.attachment && name === "short"
          ? {
              attachments: [
                {
                  id: crypto.randomUUID(),
                  url: "",
                  data: options.attachment,
                  filename: "private-name.png",
                  mimeType: "image/png",
                  size: 100,
                },
              ],
            }
          : {},
    };
    messages[answerId] = {
      ...message,
      ...time(1),
      id: answerId,
      parentId: questionId,
      role: ChatMessageRole.ASSISTANT,
      isAI: true,
      model: ChatModelId.CLAUDE_OPUS_5_6,
      content: CASES[name].answer,
    };
    parentId = answerId;
  }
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
          title: names.join(", "),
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

async function openPicture(
  page: Page,
  text: typeof t = t,
  turn = 0,
): Promise<void> {
  const action = page.getByRole("button", { name: text("title") }).nth(turn);
  await action.waitFor({ state: "attached" });
  await action.click();
  await ready(page, text);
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

async function closePicture(page: Page): Promise<void> {
  await page.keyboard.press("Escape");
  await page.getByRole("dialog").waitFor({ state: "hidden" });
}

async function ready(page: Page, text: typeof t = t): Promise<void> {
  // A change first takes the last picture away, then hands out the new one.
  await page.waitForTimeout(150);
  await page
    .getByRole("dialog")
    .getByRole("button", { name: text("save"), disabled: false })
    .waitFor();
}

async function screenshot(page: Page, name: string): Promise<void> {
  if (picturesDir) {
    await page.screenshot({ path: join(picturesDir, `${name}.png`) });
  }
}

/** Saves like a person does and returns the size and how colourful it is. */
async function savePicture(
  page: Page,
  name: string,
): Promise<{ width: number; height: number; bytes: number }> {
  // Together: a wait left alone after a failed click would fail the test later.
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page
      .getByRole("dialog")
      .getByRole("button", { name: t("save") })
      .click(),
  ]);
  const path = picturesDir
    ? join(picturesDir, `${name}.png`)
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
}

for (const engine of engines) {
  describe(`share an answer as a picture in ${engine}`, () => {
    let started: Promise<Browser> | undefined;
    const launch = (): Promise<Browser> =>
      (started ??=
        engine === "webkit"
          ? webkit.launch()
          : engine === "firefox"
            ? firefox.launch()
            : launchTestBrowser());
    afterAll(async () => {
      await (await started)?.close();
    });

    it.each([false, true])(
      "makes a picture of the usual size from every kind of answer, dark: %s",
      async (dark) => {
        const names = Object.keys(CASES)
          .filter(isCase)
          .filter((name) => DARK_CASES.has(name) === dark);
        const image = Buffer.from(
          await Bun.file(ATTACHMENT).arrayBuffer(),
        ).toString("base64");
        const page = await openCase(await launch(), names, {
          dark,
          attachment: image,
        });
        const sent: string[] = [];
        page.on("request", (request) => {
          if (request.method() !== "GET") {
            sent.push(request.postData() ?? "");
          }
        });
        const frame = page.frameLocator("[role=dialog] iframe");
        for (const [turn, name] of names.entries()) {
          await undisturbed(page, async () => {
            await openPicture(page, t, turn);
            await screenshot(page, `${engine}-screen-${name}`);
            // An attached image stays out until the person adds it.
            if (name === "short") {
              await expect(frame.locator("img[alt='']").count()).resolves.toBe(0);
            }
            const picture = await savePicture(page, `${engine}-${name}`);
            // At most 4:5, or a feed cuts it off. A short answer has less.
            expect(picture.width).toBe(1170);
            expect(picture.height).toBeLessThanOrEqual(1461);
            expect(picture.height < 900).toBe(name === "short");
            // An empty card of this size is far smaller.
            expect(picture.bytes).toBeGreaterThan(30_000);
            if (name === "short") {
              await page.getByRole("switch", { name: t("attachments") }).click();
              await frame.locator("img[alt='']").waitFor();
              await ready(page);
              // The image leaves room for the whole answer.
              await expect(
                frame.locator("[data-picture-cut]").count(),
              ).resolves.toBe(0);
              await screenshot(page, `${engine}-screen-attachment`);
              await savePicture(page, `${engine}-attachment`);
            }
            if (name === "long") {
              const cuts = frame.locator("[data-picture-cut]");
              await expect(cuts.count()).resolves.toBe(1);
              // The person scrolls to a part: both cuts are marked.
              const box = frame.locator("[tabindex='0']");
              const position = (): Promise<number> =>
                box.evaluate(({ scrollTop }) => scrollTop);
              await box.evaluate((element) => {
                element.scrollTop = 420;
              });
              await cuts.nth(1).waitFor();
              await ready(page);
              await expect(cuts.count()).resolves.toBe(2);
              // The part moves by less than a line and then stays.
              const chosen = await position();
              expect(Math.abs(chosen - 420)).toBeLessThan(40);
              await page.waitForTimeout(1200);
              await expect(position()).resolves.toBe(chosen);
              await screenshot(page, `${engine}-screen-part`);
              await savePicture(page, `${engine}-part`);
              // Escape also closes from inside the picture.
              await box.focus();
            }
            await closePicture(page);
          });
          // Nothing of the chat goes out while the picture is made or saved.
          expect(sent.join("\n")).not.toContain(CASES[name].question);
        }
        await page.context().close();
      },
      PICTURES_TIMEOUT_MS,
    );

    it(
      "hands the file to the share sheet and says when copying is refused",
      async () => {
        const locale = "de-DE";
        const { t: german } = scopedTranslation.scopedT(locale);
        const page = await openCase(await launch(), ["code"], {
          locale,
          sharesButRefusesCopy: true,
        });
        await undisturbed(page, async () => {
        await openPicture(page, german);
        const dialog = page.getByRole("dialog");
        await dialog
          .getByRole("button", { name: german("share"), exact: true })
          .click();
        await expect(page.title()).resolves.toBe(
          "shared image/png unbottled.ai.png",
        );
        await dialog.getByRole("button", { name: german("copy") }).click();
        await dialog.getByText(german("failed.copy")).waitFor();
        await screenshot(page, `${engine}-screen-refused-de`);
        });
        await page.context().close();
      },
      E2E_TEST_TIMEOUT_MS,
    );

    it.each([ViewMode.LINEAR, ViewMode.THREADED, ViewMode.FLAT])(
      "opens from the row under the answer on a phone and on a desktop: %s",
      async (viewMode) => {
        const browser = await launch();
        await Promise.all(
          [false, true].map(async (desktop) => {
            const page = await openCase(browser, ["short"], {
              desktop,
              viewMode,
              dark: desktop,
            });
            const kind = `${viewMode.split(".").at(-1)}-${desktop ? "desktop" : "phone"}`;
            await undisturbed(page, async () => {
              const action = page.getByRole("button", { name: t("title") });
              await action.waitFor({ state: "attached" });
              await action.hover();
              // The row fades in.
              await page.waitForTimeout(400);
              await screenshot(page, `${engine}-action-${kind}`);
              await openPicture(page);
              await screenshot(page, `${engine}-screen-${kind}`);
              const box = await page.getByRole("dialog").boundingBox();
              const viewport = page.viewportSize();
              expect(box && viewport && box.height <= viewport.height).toBe(
                true,
              );
              await closePicture(page);
            });
            await page.context().close();
          }),
        );
      },
      E2E_TEST_TIMEOUT_MS,
    );
  });
}
