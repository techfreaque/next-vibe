/// <reference path="../../../unified-ui/hooks/jsdom.d.ts" />

/**
 * Every complete code block ends up highlighted with line numbers, whatever
 * its size: blocks over HIGHLIGHT_MAX_CHARS used to stay plain gray without
 * line numbers while smaller ones were colored, so a coding thread switched
 * looks from answer to answer (prod 2026-12-19 T-158).
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { JSDOM } from "jsdom";
import { renderToStaticMarkup } from "react-dom/server";

import { LoggerProvider } from "../hooks/logger-provider";
import { splitCodeChunks } from "../lib/markdown-code-chunks";
import { CodeBlock } from "./markdown";

const dom = new JSDOM("<!doctype html><html><body></body></html>");

beforeAll(() => {
  Object.assign(globalThis, {
    window: dom.window,
    document: dom.window.document,
    navigator: dom.window.navigator,
    HTMLElement: dom.window.HTMLElement,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
});

afterAll(() => {
  dom.window.close();
});

const line =
  "  packet[i] = (uint8_t)(checksum ^ 0x5A); // fold the beacon byte\n";
const bigCode = line.repeat(800).trimEnd();
const lineCount = bigCode.split("\n").length;

describe("splitCodeChunks", () => {
  it("cuts at line ends, keeps every line and numbers chunks continuously", () => {
    const chunks = splitCodeChunks(bigCode, 8_000);
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.map((chunk) => chunk.text).join("\n")).toBe(bigCode);
    for (const [index, chunk] of chunks.entries()) {
      expect(chunk.text.length).toBeLessThanOrEqual(8_000);
      const next = chunks[index + 1];
      if (next) {
        expect(next.startLine).toBe(
          chunk.startLine + chunk.text.split("\n").length,
        );
      }
    }
  });
});

describe("CodeBlock over the highlight limit", () => {
  it("shows line numbers in the server render already", () => {
    const html = renderToStaticMarkup(
      <LoggerProvider locale="en-US">
        <CodeBlock code={bigCode} language="cpp" />
      </LoggerProvider>,
    );
    expect(bigCode.length).toBeGreaterThan(32_000);
    expect(html).toContain(`>${lineCount}</span>`);
    expect(html).toContain(">1</span>");
  });

  it("highlights every chunk after mount, one task per chunk", async () => {
    const { act } = await import("react");
    const { createRoot } = await import("react-dom/client");
    const container = dom.window.document.createElement("div");
    dom.window.document.body.append(container);
    const root = createRoot(container);
    await act(async () => {
      root.render(
        <LoggerProvider locale="en-US">
          <CodeBlock code={bigCode} language="cpp" />
        </LoggerProvider>,
      );
    });
    const chunkCount = splitCodeChunks(bigCode, 8_000).length;
    for (let task = 0; task <= chunkCount; task++) {
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 5));
      });
    }
    const highlighted = container.querySelectorAll("pre code .token");
    expect(highlighted.length).toBeGreaterThan(lineCount);
    expect(container.querySelectorAll("pre").length).toBe(chunkCount);
    const numbers = [
      ...container.querySelectorAll(".linenumber"),
    ].map((node) => Number(node.textContent));
    expect(numbers).toHaveLength(lineCount);
    expect(numbers.at(-1)).toBe(lineCount);
    await act(async () => {
      root.unmount();
    });
  });
});
