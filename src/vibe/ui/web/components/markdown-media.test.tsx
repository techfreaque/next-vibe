/// <reference path="../../../unified-ui/hooks/jsdom.d.ts" />

import { describe, expect, it, spyOn } from "bun:test";
import { JSDOM } from "jsdom";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";

import { LoggerProvider } from "../hooks/logger-provider";
import { isRenderableMarkdownMediaSrc } from "../lib/markdown-media";
import { Markdown, ServerRenderBudget } from "./markdown";

describe("Markdown media", () => {
  it("omits an empty XML fence without losing literal code", () => {
    const empty = renderToStaticMarkup(
      <LoggerProvider locale="en-US">
        <Markdown content={"Before\n\n```xml\n```\n\nAfter"} />
      </LoggerProvider>,
    );
    expect(empty).not.toContain("undefined");
    expect(empty).not.toContain("<pre");
    expect(empty).toContain("Before");
    expect(empty).toContain("After");

    const literal = renderToStaticMarkup(
      <LoggerProvider locale="en-US">
        <Markdown content={"```xml\nundefined\n```"} />
      </LoggerProvider>,
    );
    expect(literal).toContain("<pre");
    expect(literal).toContain("undefined");
  });

  const fileRoot = "/api/en-GLOBAL/vibe/agent/chat/threads/files";
  const fileThread = "7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e70";
  const chatVideo = `${fileRoot}/${fileThread}/clip.mp4`;

  it("marks chat file links and videos in markdown outside a chat view with via=md", () => {
    const html = renderToStaticMarkup(
      <Markdown
        content={`[the file](${chatVideo}) ![clip](${chatVideo}) [site](https://example.com/a)`}
      />,
    );
    expect(html).toContain(`href="${chatVideo}?via=md"`);
    expect(html).toContain(`src="${chatVideo}?via=md"`);
    expect(html).toContain('href="https://example.com/a"');
  });

  it("renders a URL written in inline code as a clickable link", () => {
    const url =
      "https://unbottled.ai/api/en-US/vibe/agent/cortex/read?download=true&path=%2Fdocuments%2Fa.ino";
    const html = renderToStaticMarkup(
      <Markdown content={`Download: \`${url}\` ok`} />,
    );
    expect(html).toContain("<a ");
    expect(html).toContain("download=true&amp;path=%2Fdocuments%2Fa.ino");
    expect(html).toContain("<code");
    const plain = renderToStaticMarkup(<Markdown content="Use `#define X`." />);
    expect(plain).not.toContain("<a ");
  });

  it("renders a video link written as an image as playable video", () => {
    const html = renderToStaticMarkup(
      <Markdown content="![Recorded clip](/api/chat/files/example/clip.mp4?download=0)" />,
    );
    expect(html).toContain("<video");
    expect(html).toContain('controls=""');
    expect(html).toContain('src="/api/chat/files/example/clip.mp4?download=0"');
    expect(html).not.toContain("<img");
  });

  it("keeps image URLs with a video extension in their query as images", () => {
    const html = renderToStaticMarkup(
      <Markdown content="![Thumbnail](/images/thumbnail.png?for=clip.mp4)" />,
    );
    expect(html).toContain("<img");
    expect(html).not.toContain("<video");
  });

  it("renders an unavailable attachment for an invalid thread identifier", () => {
    const root = "/api/en-GLOBAL/vibe/agent/chat/threads/files";
    const thread = "7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e70";
    const invalid = renderToStaticMarkup(
      <Markdown content={`![Attachment](${root}/${thread}00/preview.webp)`} />,
    );
    const valid = renderToStaticMarkup(
      <Markdown content={`![Attachment](${root}/${thread}/preview.webp)`} />,
    );

    expect(invalid).toContain("unavailable");
    expect(invalid).not.toContain("<img");
    expect(valid).toContain(`<img src="${root}/${thread}/preview.webp"`);
  });

  it("renders an incomplete Cortex upload as an unavailable attachment", () => {
    const invalid = renderToStaticMarkup(
      <Markdown content="![Attachment](/uploads/placeholder.png?preview=1)" />,
    );
    const valid = renderToStaticMarkup(
      <Markdown content="![Thumbnail](https://cdn.example.com/uploads/photo.png)" />,
    );

    expect(invalid).toContain("unavailable");
    expect(invalid).not.toContain("<img");
    expect(valid).toContain('<img src="https://cdn.example.com/uploads/photo.png"');
  });

  it("renders relative and ellipsis placeholder image paths as text instead of broken img requests", () => {
    expect(isRenderableMarkdownMediaSrc("BASE/abc123.webp")).toBe(false);
    expect(isRenderableMarkdownMediaSrc("url")).toBe(false);
    expect(isRenderableMarkdownMediaSrc("./local.png")).toBe(false);
    expect(isRenderableMarkdownMediaSrc("//example.com/x.png")).toBe(false);
    expect(isRenderableMarkdownMediaSrc("/uploads/...")).toBe(false);
    expect(isRenderableMarkdownMediaSrc("/uploads/.../file.png")).toBe(false);
    expect(
      isRenderableMarkdownMediaSrc("https://example.com/uploads/..."),
    ).toBe(false);
    expect(
      isRenderableMarkdownMediaSrc(
        "/files/9ad4de1b-113e-4c23-91f5-5bc71bdb3d02.webp",
      ),
    ).toBe(false);
    for (const damaged of [
      "/api/files/9ad4de1b-113e-4c23-91f5-5bc71bdb3d02.png",
      "/api/en-GLOBAL/vibe/agent/chat/threads/files/7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e/9ad4de1b-113e-4c23-91f5-5bc71bdb3d02.webp",
    ]) {
      expect(isRenderableMarkdownMediaSrc(damaged)).toBe(false);
    }
    expect(isRenderableMarkdownMediaSrc("/api/chat/files/a/b.webp")).toBe(true);
    // Our own address in front of the same path changes nothing; another site's does.
    const app = "https://app.example";
    const file = "/files/9ad4de1b-113e-4c23-91f5-5bc71bdb3d02.webp";
    expect(isRenderableMarkdownMediaSrc(`${app}${file}`, app)).toBe(false);
    expect(isRenderableMarkdownMediaSrc(`${app}/en-US/pricing`, app)).toBe(
      false,
    );
    expect(
      isRenderableMarkdownMediaSrc(`${app}/api/chat/files/a/b.webp`, app),
    ).toBe(true);
    expect(
      isRenderableMarkdownMediaSrc(`https://cdn.example.org${file}`, app),
    ).toBe(true);
    // An address of a page is no picture; a file or an endpoint can be one.
    expect(
      isRenderableMarkdownMediaSrc("/7c0f5b1e-0000-4000-8000-000000000001"),
    ).toBe(false);
    expect(isRenderableMarkdownMediaSrc("/en-US/pricing?x=1.png")).toBe(false);
    expect(isRenderableMarkdownMediaSrc("/images/logo.svg?v=2")).toBe(true);
    expect(isRenderableMarkdownMediaSrc("/_next/image?url=x&w=64")).toBe(true);
    expect(
      isRenderableMarkdownMediaSrc("/api/chat/files/a/photo...v2.png"),
    ).toBe(true);
    expect(isRenderableMarkdownMediaSrc("https://cdn.example.com/a.webp")).toBe(
      true,
    );
    expect(isRenderableMarkdownMediaSrc("data:image/png;base64,AAAA")).toBe(
      true,
    );

    const html = renderToStaticMarkup(
      <Markdown content="![Generated scene](BASE/4b17f6cf-2c87-4231-94c6-0a9fd90e1c9d.webp)" />,
    );
    expect(html).not.toContain("<img");
    expect(html).toContain("Generated scene");
  });

  it("routes thinking-block markdown images through MarkdownImage so placeholders never render raw img tags", () => {
    const html = renderToStaticMarkup(
      <Markdown
        content={
          "<think>\n![Draft](url)\n\n![Hallucinated](/uploads/...)\n</think>\nFinal answer"
        }
        messageId="msg-1"
        collapseState={{
          isCollapsed: () => false,
          toggleCollapse: () => undefined,
        }}
      />,
    );
    expect(html).not.toContain("<img");
    expect(html).toContain("Draft");
    expect(html).toContain("Hallucinated");
    expect(html).toContain("Final answer");
  });

  it("renders a dot-only image host as text without an image request", () => {
    expect(isRenderableMarkdownMediaSrc("https://.../")).toBe(false);
    expect(
      isRenderableMarkdownMediaSrc("https://%2e%2e%2e/preview.png"),
    ).toBe(false);
    expect(
      isRenderableMarkdownMediaSrc("https://cdn.example.com./preview.png"),
    ).toBe(true);

    const html = renderToStaticMarkup(
      <Markdown content="![Generated preview](https://.../)" />,
    );
    expect(html).toContain("Generated preview");
    expect(html).not.toContain("<img");
  });

  it("renders a generated example-domain image as its alt text", () => {
    const html = renderToStaticMarkup(
      <Markdown content="![Generated image](https://example.com/output.jpg)" />,
    );
    expect(html).toContain("Generated image");
    expect(html).not.toContain("<img");
    expect(isRenderableMarkdownMediaSrc("https://www.example.net./clip.mp4")).toBe(
      false,
    );
    expect(isRenderableMarkdownMediaSrc("https://example.com.example.dev/image.png")).toBe(
      true,
    );
  });

  it("records a visible markdown fallback for cross-origin URLs mimicking our storage path, but not same-origin storage URLs (prod L2oIwuaIcj__qxJj)", async () => {
    const { JSDOM } = await import("jsdom");
    const { act } = await import("react");
    const { createRoot } = await import("react-dom/client");
    const {
      describeMarkdownImageFallback,
      hasVisibleExternalImageFallback,
      hasVisibleMarkdownImageFallback,
      isUnavailableMediaFallback,
    } = await import(
      "../../../logger/client-context"
    );

    const dom = new JSDOM("<!doctype html><body><div id='root'></div></body>", {
      url: "https://example.org/es-ES/threads/incognito/new",
    });
    const globals = {
      window: dom.window,
      document: dom.window.document,
      HTMLElement: dom.window.HTMLElement,
      HTMLImageElement: dom.window.HTMLImageElement,
      HTMLSpanElement: dom.window.HTMLSpanElement,
      Node: dom.window.Node,
      Event: dom.window.Event,
      PerformanceResourceTiming: globalThis.PerformanceResourceTiming,
      getComputedStyle: dom.window.getComputedStyle.bind(dom.window),
      IS_REACT_ACT_ENVIRONMENT: true,
    };
    const names = Object.keys(globals);
    const saved = names.map((name) =>
      Object.getOwnPropertyDescriptor(globalThis, name),
    );
    Object.assign(globalThis, globals);

    const protoRect = dom.window.HTMLElement.prototype.getClientRects;
    dom.window.HTMLElement.prototype.getClientRects = (): DOMRectList => {
      const rect: DOMRect = {
        x: 0,
        y: 0,
        width: 100,
        height: 20,
        top: 0,
        right: 100,
        bottom: 20,
        left: 0,
        toJSON: (): Record<string, number> => ({}),
      };
      return {
        length: 1,
        item: (index: number): DOMRect | null => (index === 0 ? rect : null),
        [Symbol.iterator]: function* (): ArrayIterator<DOMRect> {
          yield rect;
        },
      };
    };

    try {
      const thread = "7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e70";
      const filePath = `/api/en-GLOBAL/vibe/agent/chat/threads/files/${thread}/preview.png`;

      const extContainer = dom.window.document.createElement("div");
      dom.window.document.body.append(extContainer);
      const extRoot = createRoot(extContainer);
      await act(async () => {
        extRoot.render(
          <Markdown content={`![Remote](https://cdn.example.com${filePath})`} />,
        );
      });
      const extImg = extContainer.querySelector("img");
      expect(extImg).not.toBeNull();
      const extErr = new dom.window.Event("error");
      await act(async () => {
        extImg?.dispatchEvent(extErr);
        expect(describeMarkdownImageFallback(extErr)).toBe("waiting-for-commit");
      });
      expect(hasVisibleMarkdownImageFallback(extErr)).toBe(true);
      expect(describeMarkdownImageFallback(extErr)).toBe("placeholder-visible");
      await act(async () => {
        extRoot.unmount();
      });
      expect(describeMarkdownImageFallback(extErr)).toBe("placeholder-detached");

      const localContainer = dom.window.document.createElement("div");
      dom.window.document.body.append(localContainer);
      const localRoot = createRoot(localContainer);
      await act(async () => {
        localRoot.render(<Markdown content={`![Own](${filePath})`} />);
      });
      const localImg = localContainer.querySelector("img");
      expect(localImg).not.toBeNull();
      const localErr = new dom.window.Event("error");
      await act(async () => {
        localImg?.dispatchEvent(localErr);
      });
      expect(hasVisibleMarkdownImageFallback(localErr)).toBe(false);
      expect(describeMarkdownImageFallback(localErr)).toBe("handler-unobserved");
      await act(async () => {
        localRoot.unmount();
      });

      // Our route answered 404 and reported why: the card answers the picture
      // (prod oal6Kub_D8BflfOX).
      const requestedAt = performance.now();
      class MissingFileTiming {
        entryType = "resource";
        initiatorType = "img";
        name = `https://example.org${filePath}`;
        startTime = requestedAt;
        responseStart = this.startTime;
        responseEnd = this.startTime;
        duration = 0;
        responseStatus = 404;
      }
      Object.assign(globalThis, {
        PerformanceResourceTiming: MissingFileTiming,
      });
      const entries = spyOn(performance, "getEntriesByName").mockImplementation(
        () => [
          Object.assign(new MissingFileTiming(), {
            toJSON: (): Record<string, number> => ({}),
          }),
        ],
      );
      const missingRoot = createRoot(localContainer);
      await act(async () => {
        missingRoot.render(<Markdown content={`![Own](${filePath})`} />);
      });
      const missing = new dom.window.Event("error");
      await act(async () => {
        localContainer.querySelector("img")?.dispatchEvent(missing);
      });
      entries.mockRestore();
      expect(localContainer.textContent).toContain("unavailable");
      expect(isUnavailableMediaFallback(missing)).toBe(true);
      expect(hasVisibleExternalImageFallback(missing)).toBe(true);
      expect(isUnavailableMediaFallback(localErr)).toBe(false);
      await act(async () => {
        missingRoot.unmount();
      });
    } finally {
      dom.window.HTMLElement.prototype.getClientRects = protoRect;
      for (const [index, name] of names.entries()) {
        const descriptor = saved[index];
        if (descriptor) {
          Object.defineProperty(globalThis, name, descriptor);
        } else {
          Reflect.deleteProperty(globalThis, name);
        }
      }
      dom.window.close();
    }
  });
});

// What is highlighted and parsed decides the time, so these tests count that. A
// time limit would only measure how busy the machine is.
describe("Markdown code blocks on the server", () => {
  const render = (content: string): string =>
    renderToStaticMarkup(
      <LoggerProvider locale="en-US">
        <Markdown content={content} />
      </LoggerProvider>,
    );
  const line =
    "const value = items.map((item) => ({ id: item.id, total: item.price * 3 }));\n";

  it("highlights a small block during server render", () => {
    const html = render("```javascript\n" + line.repeat(5) + "```");
    expect(html).toContain('class="token');
  });

  it("renders a large block plain on the server instead of tokenizing it", () => {
    const code = line.repeat(1500);
    const html = render("```javascript\n" + code + "```");
    expect(html).not.toContain('class="token');
    expect(html).toContain("items.map((item)");
  });

  it("renders every block plain when the page holds too much code in total", () => {
    // Each block is under the per-block limit; 40 of them are not (prod
    // 12-19 06:42: one threads page, ~250 KB of code, 1.9 s per render).
    const block = "```javascript\n" + line.repeat(80) + "```";
    const contents = Array.from({ length: 40 }, () => block);
    const html = renderToStaticMarkup(
      <LoggerProvider locale="en-US">
        <ServerRenderBudget
          messages={contents.map((content, index) => ({
            id: String(index),
            content,
          }))}
        >
          {contents.map((content, index) => (
            <Markdown key={index} content={content} />
          ))}
        </ServerRenderBudget>
      </LoggerProvider>,
    );
    expect(html).not.toContain('class="token');
    expect(html).toContain("items.map((item)");
  });

  it("keeps highlighting a page whose code fits the budget", () => {
    const contents = ["```javascript\n" + line.repeat(5) + "```", null, "plain text"];
    const html = renderToStaticMarkup(
      <LoggerProvider locale="en-US">
        <ServerRenderBudget
          messages={contents.map((content, index) => ({
            id: String(index),
            content,
          }))}
        >
          <Markdown content={contents[0] ?? ""} />
        </ServerRenderBudget>
      </LoggerProvider>,
    );
    expect(html).toContain('class="token');
  });

  it("parses only the newest messages of a long thread on the server", () => {
    // Prod 12-19 17:22 (S2): a threads render held the renderer 707 ms in
    // micromark/unist list parsing and missed the 850 ms readiness probe.
    const item =
      "- **Point** with *emphasis*, a [link](https://example.com) and `code`\n";
    const content = item.repeat(80);
    const messages = Array.from({ length: 60 }, (_, index) => ({
      id: `m${index}`,
      content,
    }));
    const html = renderToStaticMarkup(
      <LoggerProvider locale="en-US">
        <ServerRenderBudget messages={messages}>
          {messages.map((message) => (
            <Markdown
              key={message.id}
              content={message.content}
              messageId={message.id}
            />
          ))}
        </ServerRenderBudget>
      </LoggerProvider>,
    );
    const parsed = html.split(">Point</strong>").length - 1;
    // ~5.4k chars per message: the newest 5 fit the 30k budget.
    expect(parsed).toBe(5 * 80);
    // The older ones still carry their full text, unparsed.
    expect(html.split("- **Point**").length - 1).toBe(55 * 80);
  });

  it("keeps one oversized markdown outside a list plain on the server", () => {
    const content = "- **x** item\n".repeat(4_000);
    const html = renderToStaticMarkup(<Markdown content={content} />);
    expect(html).not.toContain(">x</strong>");
    expect(html).toContain("- **x** item");
  });

  it("retries a failed same-origin storage image once when visible before showing unavailable (prod q-kQTvQms1zSwVHO)", async () => {
    const dom = new JSDOM("<!doctype html><body></body>", {
      url: "https://unbottled.ai/en-GLOBAL/threads/private/test",
    });
    let visibility: DocumentVisibilityState = "hidden";
    Object.defineProperty(dom.window.document, "visibilityState", {
      configurable: true,
      get: () => visibility,
    });
    const globals = ["window", "document", "navigator", "IS_REACT_ACT_ENVIRONMENT"];
    const previous = globals.map(
      (key): [string, PropertyDescriptor | undefined] => [
        key,
        Object.getOwnPropertyDescriptor(globalThis, key),
      ],
    );
    const container = dom.window.document.createElement("div");
    dom.window.document.body.append(container);
    let root: ReturnType<typeof createRoot> | undefined;
    const wait = (ms: number): Promise<void> =>
      new Promise((resolve) => {
        setTimeout(resolve, ms);
      });
    try {
      Object.assign(globalThis, {
        window: dom.window,
        document: dom.window.document,
        navigator: dom.window.navigator,
        IS_REACT_ACT_ENVIRONMENT: true,
      });
      const imgUrl =
        "/api/en-GLOBAL/vibe/agent/chat/threads/files/7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e70/generated.png";
      await act(async () => {
        root = createRoot(container);
        root.render(
          <LoggerProvider locale="en-GLOBAL">
            <Markdown content={`![Generated](${imgUrl})`} />
          </LoggerProvider>,
        );
      });
      const firstImg = container.querySelector("img");
      expect(firstImg).not.toBeNull();

      // First failure while tab is hidden: stays mounted waiting for visibility.
      await act(async () => {
        firstImg?.dispatchEvent(new dom.window.Event("error"));
      });
      expect(container.querySelector("img")).not.toBeNull();

      // Tab becomes visible: remounts the image for one retry.
      visibility = "visible";
      await act(async () => {
        dom.window.document.dispatchEvent(
          new dom.window.Event("visibilitychange"),
        );
      });
      await act(async () => wait(600));
      const retriedImg = container.querySelector("img");
      expect(retriedImg).not.toBeNull();
      expect(retriedImg).not.toBe(firstImg);

      // Second failure: now shows the unavailable fallback.
      await act(async () => {
        retriedImg?.dispatchEvent(new dom.window.Event("error"));
      });
      expect(container.querySelector("img")).toBeNull();
    } finally {
      await act(async () => root?.unmount());
      for (const [key, descriptor] of previous) {
        if (descriptor) {
          Object.defineProperty(globalThis, key, descriptor);
        } else {
          Reflect.deleteProperty(globalThis, key);
        }
      }
      dom.window.close();
    }
  });
});
