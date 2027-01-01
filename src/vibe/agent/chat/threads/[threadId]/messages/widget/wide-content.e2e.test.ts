import { DefaultFolderId } from "next-vibe/core/execution-context";
import {
  E2E_LOCALE,
  E2E_TEST_TIMEOUT_MS,
  resolveE2EBaseUrl,
} from "next-vibe/tooling/testing/e2e/config";
import { launchTestBrowser } from "next-vibe/tooling/testing/e2e/harness";
import { newTestBrowserPage } from "next-vibe/tooling/testing/playwright-test-guard.mjs";
import { protectTestBrowserContext } from "next-vibe/tooling/testing/production-guard.mjs";
import { devices, type Page, webkit } from "playwright";
import { expect, it } from "vitest";

import {
  ChatMessageRole,
  ThreadStatus,
  ThreadStreamingState,
  ViewMode,
} from "../../../../enum";
import { DOM_IDS } from "./layout";

const widths = [390, 320];
const views = [ViewMode.LINEAR, ViewMode.THREADED, ViewMode.FLAT];
const finalParagraph = "End of the wide history.";
const token = "unbrokentoken".repeat(12);
const url = `https://example.com/${"very-long-path-segment".repeat(8)}?q=${token}`;
const fileName = `${"quarterly_report_final".repeat(6)}.pdf`;

const markdown = [
  `# Heading ${token}`,
  `A paragraph with ${token} and ${url} in it.`,
  `[${token}](${url}) and \`${token}${token}\``,
  `- item ${token}`,
  `> quote ${token}`,
  `| ${"Column heading | ".repeat(6)}\n| ${"--- | ".repeat(6)}\n| ${`${token} | `.repeat(6)}`,
  `\`\`\`bash\ncurl ${url} ${url}\n\`\`\``,
  `![${token}](https://example.com/missing.png)`,
].join("\n\n");

const toolCalls = [
  ["execute-tool", { toolName: "support-ticket", input: { ticketId: token } }],
  [
    "execute-tool",
    { toolName: "support-ticket-reply", input: { message: markdown } },
  ],
  [
    "execute-tool",
    {
      toolName: "cortex-edit",
      input: { path: `/documents/${token}.md`, find: token, replace: url },
    },
  ],
  ["execute-tool", { toolName: "cortex-delete", input: { path: url } }],
  ["run_code", { code: `print("${token}${token}")` }],
  ["fetch-url-content", { url }],
  ["web-search", { query: `${token} ${token}` }],
  ["contact-form", { name: token, message: markdown }],
  [token, { [token]: token }],
] as const;

/** What sticks out of the chat's right edge without a box of its own to scroll in. */
function overflow(page: Page): Promise<{
  document: number;
  scroller: number;
  culprits: string[];
}> {
  return page.evaluate(async (containerId) => {
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    });
    // oxlint-disable-next-line restricted/no-browser-globals -- runs inside the test page
    const doc = document;
    const scroller = doc.getElementById(containerId);
    if (!scroller) {
      return { document: -1, scroller: -1, culprits: ["no scroller"] };
    }
    const edge = scroller.getBoundingClientRect().left + scroller.clientWidth;
    const contained = (element: Element): boolean => {
      let parent = element.parentElement;
      while (parent && parent !== scroller) {
        if (getComputedStyle(parent).overflowX !== "visible") {
          return true;
        }
        parent = parent.parentElement;
      }
      return false;
    };
    const culprits = [...scroller.querySelectorAll("*")]
      .filter(
        (element) =>
          element.getBoundingClientRect().right > edge + 1 &&
          !contained(element),
      )
      .map(
        (element) =>
          `${element.tagName}.${element.getAttribute("class")} +${Math.round(element.getBoundingClientRect().right - edge)}`,
      );
    return {
      document:
        doc.documentElement.scrollWidth - doc.documentElement.clientWidth,
      scroller: scroller.scrollWidth - scroller.clientWidth,
      culprits: culprits.slice(0, 12),
    };
  }, DOM_IDS.MESSAGES_CONTAINER);
}

for (const engine of ["Chromium", "WebKit"]) {
  const run = engine === "Chromium" || process.env["E2E_WEBKIT"] === "1";
  (run ? it : it.skip)(
    `wide content never makes the phone chat scroll sideways in ${engine}`,
    async () => {
      const baseURL = resolveE2EBaseUrl();
      expect(baseURL).toBeTruthy();
      if (!baseURL) {
        return;
      }
      const browser =
        engine === "WebKit"
          ? await webkit.launch({
              proxy: {
                server: "http://127.0.0.1:9",
                bypass: "localhost,127.0.0.1",
              },
            })
          : await launchTestBrowser();
      try {
        const threadId = crypto.randomUUID();
        const at = Date.now();
        const base = {
          threadId,
          authorId: "incognito",
          model: null,
          metadata: {},
        };
        let parentId: string | null = null;
        const rows: Array<{ id: string }> = [];
        const add = (
          role: ChatMessageRole,
          content: string | null,
          metadata = {},
        ): string => {
          const id = crypto.randomUUID();
          const time = new Date(at + rows.length).toISOString();
          rows.push({
            ...base,
            id,
            parentId,
            role,
            isAI: role !== ChatMessageRole.USER,
            content,
            metadata,
            createdAt: time,
            updatedAt: time,
          } as (typeof rows)[number]);
          parentId = id;
          return id;
        };
        add(ChatMessageRole.USER, `${token} ${url}`, {
          attachments: [
            {
              id: "a",
              url: "",
              filename: fileName,
              mimeType: "application/pdf",
              size: 1000,
              data: "JVBERi0=",
            },
          ],
        });
        add(ChatMessageRole.ASSISTANT, `<think>${token}</think>\n${markdown}`);
        for (const [index, [toolName, args]] of toolCalls.entries()) {
          add(ChatMessageRole.TOOL, null, {
            toolCall: {
              toolCallId: `call-${index}`,
              toolName,
              args,
              result: {
                stdout: `${token}${token}`,
                message: markdown,
                url,
                downloadUrl: url,
                path: `/documents/${token}.md`,
                outputFiles: [{ path: url, downloadUrl: url }],
              },
            },
          });
        }
        // A card waiting for a yes lists every value of its call.
        add(ChatMessageRole.TOOL, null, {
          toolCall: {
            toolCallId: "waiting-call",
            toolName: "execute-tool",
            args: {
              toolName: "cortex-write",
              input: { path: `/documents/${token}.md`, content: markdown, url },
            },
            requiresConfirmation: true,
            waitingForConfirmation: true,
          },
        });
        add(ChatMessageRole.ERROR, `${token} ${url}`);
        add(ChatMessageRole.USER, token);
        const leafId = add(ChatMessageRole.ASSISTANT, finalParagraph);

        const failures: string[] = [];
        for (const width of widths) {
          for (const view of views) {
            const context = await browser.newContext({
              ...devices["iPhone 13"],
              baseURL,
              viewport: { width, height: 844 },
              serviceWorkers: "block",
            });
            await protectTestBrowserContext(context);
            await context.addInitScript(
              (entries) => {
                for (const [key, value] of Object.entries(entries)) {
                  // oxlint-disable-next-line restricted/no-browser-globals -- seeds the isolated browser profile
                  localStorage.setItem(key, value);
                }
              },
              {
                "chat-settings-v5": JSON.stringify({ viewMode: view }),
                incognito_threads: JSON.stringify({
                  [threadId]: {
                    id: threadId,
                    userId: "incognito",
                    title: token,
                    rootFolderId: DefaultFolderId.INCOGNITO,
                    folderId: null,
                    status: ThreadStatus.ACTIVE,
                    tags: [],
                    streamingState: ThreadStreamingState.IDLE,
                    canEdit: true,
                    canDelete: true,
                    canPost: true,
                    createdAt: new Date(at).toISOString(),
                    updatedAt: new Date(at).toISOString(),
                  },
                }),
                incognito_messages: JSON.stringify(
                  Object.fromEntries(rows.map((row) => [row.id, row])),
                ),
              },
            );
            const page =
              engine === "WebKit"
                ? await context.newPage()
                : await newTestBrowserPage(context);
            await page.goto(
              `/${E2E_LOCALE}/threads/${DefaultFolderId.INCOGNITO}/${threadId}?message=${leafId}`,
            );
            const scroller = page.locator(`#${DOM_IDS.MESSAGES_CONTAINER}`);
            await scroller.getByText(finalParagraph).first().waitFor();
            const check = async (state: string): Promise<void> => {
              const found = await overflow(page);
              if (
                found.document > 0 ||
                found.scroller > 0 ||
                found.culprits.length > 0
              ) {
                failures.push(
                  `${width} ${view} ${state}: ${JSON.stringify(found)}`,
                );
              }
            };
            await check("closed");
            // Open every group and tool card, one level after the other.
            for (let level = 0; level < 3; level += 1) {
              const closed = scroller.locator('[aria-expanded="false"]');
              for (let index = (await closed.count()) - 1; index >= 0; index--) {
                await closed
                  .nth(index)
                  .click({ timeout: 2000 })
                  .catch(() => undefined);
                if (await page.getByRole("dialog").count()) {
                  await page.keyboard.press("Escape");
                }
              }
              await check(`open ${level}`);
            }
            await context.close();
          }
        }
        expect(failures).toEqual([]);
      } finally {
        await browser.close();
      }
    },
    E2E_TEST_TIMEOUT_MS * 3,
  );
}
