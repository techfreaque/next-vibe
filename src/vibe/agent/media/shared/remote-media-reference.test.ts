import { expect, test } from "bun:test";
import { coreEnv } from "next-vibe/core/env";

import {
  describeOwnMediaPath,
  directShareMediaUrl,
  sharePageImageUrl,
  sharePageVideoUrl,
} from "./remote-media-reference";

test("identifies a malformed app upload link without retaining private path segments", () => {
  const relativeUrl = "/files/uploads/fixture/private-image.png?signature=secret";
  expect(
    describeOwnMediaPath(new URL(relativeUrl, coreEnv.NEXT_PUBLIC_APP_URL)),
  ).toEqual({ ownPathKind: "files-uploads", ownPathDepth: 4 });
  const unrelatedOrigin = new URL(relativeUrl, coreEnv.NEXT_PUBLIC_APP_URL);
  unrelatedOrigin.hostname = "media.example.invalid";
  expect(describeOwnMediaPath(unrelatedOrigin)).toEqual({
    ownPathKind: null,
    ownPathDepth: null,
  });
});

test("fetches the file behind a Drive or Dropbox share page and leaves other links alone", () => {
  const direct = (link: string): string | undefined =>
    directShareMediaUrl(new URL(link))?.href;
  expect(
    direct("https://drive.google.com/file/d/1AbCdEfGhIjKlMnOp_q-r/view?usp=sharing"),
  ).toBe("https://drive.google.com/uc?export=download&id=1AbCdEfGhIjKlMnOp_q-r");
  expect(direct("https://drive.google.com/open?id=1AbCdEfGhIjKlMnOp_q-r")).toBe(
    "https://drive.google.com/uc?export=download&id=1AbCdEfGhIjKlMnOp_q-r",
  );
  expect(direct("https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOp")).toBe(
    "https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOp",
  );
  expect(direct("https://www.dropbox.com/scl/fi/abc/photo.png?rlkey=x&dl=0")).toBe(
    "https://www.dropbox.com/scl/fi/abc/photo.png?rlkey=x&dl=1",
  );
  expect(direct("https://media.example.invalid/photo.png")).toBe(
    "https://media.example.invalid/photo.png",
  );
  expect(directShareMediaUrl(null)).toBeNull();
});

test("finds the preview image a share page names, in any attribute order", () => {
  const page = new URL("https://share.example/v/abc123");
  const html = (head: string): Uint8Array =>
    new TextEncoder().encode(`<!doctype html><html><head>${head}</head><body>viewer</body></html>`);
  expect(
    sharePageImageUrl(
      html('<meta property="og:image" content="https://cdn.share.example/abc123.png?x=1&amp;y=2">'),
      page,
    )?.href,
  ).toBe("https://cdn.share.example/abc123.png?x=1&y=2");
  expect(
    sharePageImageUrl(html("<meta content='/thumb/abc123.jpg' name='twitter:image'>"), page)?.href,
  ).toBe("https://share.example/thumb/abc123.jpg");
  // No preview image, a non-http one, or the page itself: nothing to follow.
  expect(sharePageImageUrl(html('<meta name="description" content="x">'), page)).toBeNull();
  expect(sharePageImageUrl(html('<meta property="og:image" content="javascript:alert(1)">'), page)).toBeNull();
  expect(sharePageImageUrl(html(`<meta property="og:image" content="${page.href}">`), page)).toBeNull();
});

test("reads the video a page names, and no picture or sound source", () => {
  const page = new URL("https://media.example.invalid/watch/1");
  const video = (html: string): string | undefined =>
    sharePageVideoUrl(new TextEncoder().encode(html), page)?.href;
  expect(
    video('<meta property="og:video:secure_url" content="/v/a.mp4?s=1&amp;e=2">'),
  ).toBe("https://media.example.invalid/v/a.mp4?s=1&e=2");
  expect(
    video(
      `${" ".repeat(900_000)}<video controls><source src="b.mp4" type="video/mp4"></video>`,
    ),
  ).toBe("https://media.example.invalid/watch/b.mp4");
  expect(
    video('<picture><source src="c.webp" type="image/webp"></picture>'),
  ).toBeUndefined();
  expect(video('<video src="blob:https://x/1"></video>')).toBeUndefined();
});
