import { expect, it } from "bun:test";

import { API_KEY_PLACEHOLDER } from "@/api-keys/coding-tools";

import { buildDocsSnippets } from "./snippets";

it("downloads the URL from the media response and strips its signature for API-key access", () => {
  const baseUrl = "https://example.test/api/en-GLOBAL/v1";
  const unsignedUrl = `${baseUrl}/media/fixture-thread/fixture-image.png`;
  const signedUrl = `${unsignedUrl}?expires=1767830400&sig=fixture-signature`;
  const { imagesResponse, mediaFile, videoObject } = buildDocsSnippets(baseUrl);

  for (const example of [imagesResponse, mediaFile, videoObject]) {
    expect(example).not.toContain(`${baseUrl}/media/`);
  }

  const runExample = (url: string): Bun.SyncSubprocess<"pipe", "pipe"> =>
    Bun.spawnSync([
      "sh",
      "-c",
      `curl() { printf '%s\\n' "$@"; }\n${mediaFile.replace(
        "'PASTE_URL_FROM_MEDIA_RESPONSE'",
        '"$1"',
      )}`,
      "media-example",
      url,
    ]);

  const result = runExample(signedUrl);
  expect(result.exitCode).toBe(0);
  expect(result.stdout.toString().trimEnd().split("\n")).toEqual([
    "-o",
    "image.png",
    "--",
    signedUrl,
    "-o",
    "image.png",
    "-H",
    `Authorization: Bearer ${API_KEY_PLACEHOLDER}`,
    "--",
    unsignedUrl,
  ]);

  const otherHost = runExample(
    signedUrl.replace("example.test", "example.test.other.test"),
  );
  expect(otherHost.stdout.toString()).not.toContain(API_KEY_PLACEHOLDER);
  expect(otherHost.stderr.toString()).toContain(
    "Use a media URL from this API host.",
  );
});
