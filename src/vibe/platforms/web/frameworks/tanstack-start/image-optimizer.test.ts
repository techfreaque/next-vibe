import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { optimizeImage } from "next/dist/server/image-optimizer/transform";

import {
  handleImageOptimizerRequest,
  isImageOptimizerRequest,
} from "./image-optimizer";

const LOGO = "/images/unbottled-icon.png";
const request = (query: string, accept = "image/avif,image/webp,*/*"): Request =>
  new Request(`http://localhost/_next/image?${query}`, {
    headers: { accept },
  });

describe("TanStack /_next/image", () => {
  it("only claims the optimizer path", () => {
    expect(isImageOptimizerRequest(request("url=%2Fa.png&w=32&q=75"))).toBe(
      true,
    );
    expect(
      isImageOptimizerRequest(new Request("http://localhost/_next/static/a.js")),
    ).toBe(false);
  });

  it("serves the same WebP bytes as the Next optimizer", async () => {
    const response = await handleImageOptimizerRequest(
      request(`url=${encodeURIComponent(LOGO)}&w=64&q=75`),
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/webp");
    expect(response.headers.get("vary")).toBe("Accept");
    const body = new Uint8Array(await response.arrayBuffer());
    const source = readFileSync(join(process.cwd(), "public", LOGO));
    const next = await optimizeImage({
      buffer: source,
      contentType: "image/webp",
      quality: 75,
      width: 64,
    });
    expect(body.byteLength).toBeLessThan(source.byteLength / 10);
    expect(Buffer.from(body).equals(Buffer.from(next))).toBe(true);
  });

  it("keeps the source format without WebP support", async () => {
    const response = await handleImageOptimizerRequest(
      request(`url=${encodeURIComponent(LOGO)}&w=32&q=75`, "image/png"),
    );
    expect(response.headers.get("content-type")).toBe("image/png");
  });

  it("rejects widths, qualities, traversal and hosts Next rejects", async () => {
    const bad = [
      `url=${encodeURIComponent(LOGO)}&w=33&q=75`,
      `url=${encodeURIComponent(LOGO)}&w=32&q=80`,
      `url=${encodeURIComponent("/../package.json")}&w=32&q=75`,
      `url=${encodeURIComponent("/images/../../.env.png")}&w=32&q=75`,
      `url=${encodeURIComponent("https://evil.example/a.png")}&w=32&q=75`,
      `w=32&q=75`,
    ];
    for (const query of bad) {
      const response = await handleImageOptimizerRequest(request(query));
      expect(response.status).toBe(400);
    }
  });
});
