/// <reference path="../../../unified-ui/hooks/jsdom.d.ts" />

import { expect, it, mock } from "bun:test";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const fileRoot = "/api/en-GLOBAL/vibe/agent/chat/threads/files";
const chatVideo = `${fileRoot}/7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e70/clip.mp4`;
const signedVideo = `${chatVideo}?fileExpires=1&fileSig=x`;
let signingState: "signed" | "pending" = "signed";
const signedSources: (string | null | undefined)[] = [];

// The chat view's signing component needs the widget context; stand in for
// it with the same contract (signed link, or undefined while pending).
void mock.module("next-vibe/agent/chat/storage/use-signed-file-url", () => ({
  SignedChatFileLink: ({
    src,
    children,
  }: {
    src: string | null | undefined;
    children: (link: string | null | undefined) => ReactNode;
  }): ReactNode => {
    signedSources.push(src);
    if (src !== chatVideo) {
      return children(src);
    }
    return children(signingState === "signed" ? signedVideo : undefined);
  },
}));

async function render(content: string): Promise<string> {
  const { Markdown, MarkdownFileLinkProvider } = await import("./markdown");
  return renderToStaticMarkup(
    <MarkdownFileLinkProvider>
      <Markdown content={content} />
    </MarkdownFileLinkProvider>,
  );
}

it("signs chat file links and videos in markdown like the file footers", async () => {
  signingState = "signed";
  const html = await render(
    `[the file](${chatVideo}) ![clip](${chatVideo}) [site](https://example.com/a)`,
  );
  expect(html).toContain(`href="${chatVideo}?fileExpires=1&amp;fileSig=x"`);
  expect(html).toContain(`src="${chatVideo}?fileExpires=1&amp;fileSig=x"`);
  expect(html).toContain('href="https://example.com/a"');
  expect(html).not.toContain("via=");
  expect(signedSources).toContain(chatVideo);
});

it("renders no file link or video source while the signed link is pending", async () => {
  signingState = "pending";
  const html = await render(`[the file](${chatVideo}) ![clip](${chatVideo})`);
  expect(html).toContain("the file");
  expect(html).not.toContain(`href="${chatVideo}`);
  expect(html).not.toContain(`src="${chatVideo}`);
});
