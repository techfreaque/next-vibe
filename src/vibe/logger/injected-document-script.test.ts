import { expect, it } from "bun:test";

import { isInjectedDocumentScript } from "./injected-document-script";

const pageOrigin = "https://example.com";
const page = `${pageOrigin}/en-US/threads/private/new`;
const documentHtml = [
  "<html><head><script>(function(){",
  ...Array.from({ length: 80 }, () => "var a = 1;"),
  "})()</script></head>",
  "<body></body></html>",
].join("\n");

function judge(
  input: Partial<Parameters<typeof isInjectedDocumentScript>[0]>,
): boolean {
  return isInjectedDocumentScript({
    pageOrigin,
    message: "Failed to fetch",
    filename: "",
    lineno: 0,
    colno: 0,
    stack: "",
    readDocumentHtml: () => documentHtml,
    ...input,
  });
}

it("recognises positions our document does not have", () => {
  // The two shapes Chrome for iOS reported, without a stack.
  expect(judge({ filename: page, lineno: 425, colno: 18 })).toBe(true);
  expect(
    judge({
      filename: `${pageOrigin}/en-US/threads/incognito/undefined`,
      lineno: 200,
      colno: 68,
    }),
  ).toBe(true);
  // A minified script behind the end of short lines.
  expect(
    judge({
      stack: [
        "TypeError: Failed to fetch",
        `    at ${page}:17:3648`,
        `    at Object.next (${page}:17:3184)`,
        "    at new Promise (<anonymous>)",
        `    at func (${page}:19:3876)`,
      ].join("\n"),
    }),
  ).toBe(true);
});

it("keeps every position that can be ours", () => {
  expect(judge({ filename: page, lineno: 17, colno: 5 })).toBe(false);
  // Markup lines can differ between our HTML and the DOM.
  expect(judge({ filename: page, lineno: 1, colno: 9_000 })).toBe(false);
  expect(judge({ filename: page, lineno: 82, colno: 9_000 })).toBe(false);
  expect(judge({ filename: page, lineno: 83, colno: 9_000 })).toBe(false);
  // One frame inside our lines, or in a bundle, is enough.
  expect(judge({ stack: `at ${page}:425:18\nat ${page}:17:3` })).toBe(false);
  expect(
    judge({
      stack: `at ${page}:425:18\nat ${pageOrigin}/_next/static/chunks/a.js:1:5`,
    }),
  ).toBe(false);
  expect(
    judge({
      stack: `at x (chrome-extension://abc/x.js:1:5)\nat ${page}:425:18`,
    }),
  ).toBe(false);
  expect(judge({ filename: "https://cdn.example.org/x", lineno: 425 })).toBe(
    false,
  );
  expect(judge({})).toBe(false);
  expect(
    judge({
      filename: page,
      lineno: 425,
      colno: 18,
      readDocumentHtml: () => null,
    }),
  ).toBe(false);
});

it("recognises a missing name our document never mentions", () => {
  const at = { filename: page, lineno: 1, colno: 445 };
  for (const message of [
    "jQuery is not defined",
    "ReferenceError: jQuery is not defined",
    "Uncaught ReferenceError: jQuery is not defined",
    "Can't find variable: jQuery",
  ]) {
    expect(judge({ ...at, message })).toBe(true);
  }
  // `a` stands in an inline script of the document: it can be ours.
  expect(judge({ ...at, message: "a is not defined" })).toBe(false);
  expect(judge({ ...at, message: "Failed to fetch" })).toBe(false);
  expect(
    judge({
      message: "jQuery is not defined",
      stack: `at ${page}:1:445\nat ${pageOrigin}/_next/static/chunks/a.js:1:5`,
    }),
  ).toBe(false);
});
