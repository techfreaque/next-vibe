import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { FreedomGptLogo } from "./FreedomGptLogo";
import { TayLogo } from "./TayLogo";
import { UncensoredAILogo } from "./UncensoredAILogo";

const PUBLIC_PROVIDERS_DIR = resolve(process.cwd(), "public/images/providers");

function extractImgSrc(html: string): string {
  const match = /<img[^>]*\ssrc="([^"]+)"/.exec(html);
  return match?.[1] ?? "";
}

describe("Web provider logo icons", () => {
  it("inline tay.webp as a matching data URI instead of making an HTTP image request", () => {
    const html = renderToStaticMarkup(<TayLogo className="h-4 w-4" />);
    const src = extractImgSrc(html);
    const expected = `data:image/webp;base64,${readFileSync(resolve(PUBLIC_PROVIDERS_DIR, "tay.webp")).toString("base64")}`;
    expect(src).toBe(expected);
  });

  it("inline uncensored.ai.png as a matching data URI instead of making an HTTP image request", () => {
    const html = renderToStaticMarkup(<UncensoredAILogo className="h-4 w-4" />);
    const src = extractImgSrc(html);
    const expected = `data:image/png;base64,${readFileSync(resolve(PUBLIC_PROVIDERS_DIR, "uncensored.ai.png")).toString("base64")}`;
    expect(src).toBe(expected);
  });

  it("inline freedomgpt-logo.png as a matching data URI instead of making an HTTP image request", () => {
    const html = renderToStaticMarkup(<FreedomGptLogo className="h-4 w-4" />);
    const src = extractImgSrc(html);
    const expected = `data:image/png;base64,${readFileSync(resolve(PUBLIC_PROVIDERS_DIR, "freedomgpt-logo.png")).toString("base64")}`;
    expect(src).toBe(expected);
  });
});
