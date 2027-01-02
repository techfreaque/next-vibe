import { expect, it, mock, spyOn } from "bun:test";
import { ChatMediaNames } from "next-vibe/agent/chat/storage/chat-media-names";
import {
  mergeSignedFileQuery,
  signableChatFilePath,
  withSignedFileParams,
} from "next-vibe/agent/chat/storage/signed-file-url-params";
import { buildStorageFilePath } from "next-vibe/agent/chat/storage/storage-url";
import { ChatFileRepository } from "next-vibe/agent/chat/threads/files/[threadId]/[filename]/repository";
import { cortexReturnThreadPath } from "next-vibe/agent/cortex/_shared/viewer-link";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { LoggerProvider } from "../hooks/logger-provider";

const threadId = "11111111-1111-4111-8111-111111111111";
const chatVideo = buildStorageFilePath(threadId, "clip.mp4");
const signedVideo = withSignedFileParams(chatVideo, 1, "x");
let signingState: "signed" | "pending" = "signed";
let pathname = "/";
const signedSources: (string | null | undefined)[] = [];

void mock.module("next-vibe/agent/cortex/_shared/use-viewer-origin", () => ({
  useCortexViewerOrigin: (): string => pathname,
}));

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
    const path = signableChatFilePath(src);
    if (!src || !path) {
      return children(src);
    }
    return children(
      signingState === "signed"
        ? mergeSignedFileQuery(src, withSignedFileParams(path, 1, "x"))
        : undefined,
    );
  },
}));

async function render(content: string): Promise<string> {
  const { Markdown, MarkdownFileLinkProvider } = await import("./markdown");
  return renderToStaticMarkup(
    <LoggerProvider locale="en-US">
      <MarkdownFileLinkProvider>
        <Markdown content={content} />
      </MarkdownFileLinkProvider>
    </LoggerProvider>,
  );
}

it("signs chat file links and videos in markdown like the file footers", async () => {
  signingState = "signed";
  const html = await render(
    `[the file](${chatVideo}) ![clip](${chatVideo}) [site](https://example.com/a)`,
  );
  const escapedVideo = signedVideo.replaceAll("&", "&amp;");
  expect(html).toContain(`href="${escapedVideo}"`);
  expect(html).toContain(`src="${escapedVideo}"`);
  expect(html).toContain('href="https://example.com/a"');
  expect(html).not.toContain("via=");
  expect(signedSources).toContain(chatVideo);
});

it("renders an assistant's named download from a bare WebP alias as a signed link", async () => {
  signingState = "signed";
  const filename = "44444444-4444-4444-8444-444444444444.webp";
  const path = buildStorageFilePath(threadId, filename);
  const lookup = spyOn(
    ChatFileRepository,
    "getFileSourceWithReason",
  ).mockResolvedValue({
    source: { threadId, filename, contentType: "image/webp" },
  });
  try {
    const registry = new ChatMediaNames(
      {
        isPublic: true,
        leadId: "33333333-3333-4333-8333-333333333333",
        roles: [UserPermissionRole.PUBLIC],
      },
      "en-GLOBAL",
      createEndpointLogger(false, "en-GLOBAL"),
      true,
    );
    const file = await registry.made(path);
    expect(file).not.toBeNull();
    const html = await render(
      await registry.answerText(
        `[Download](${file?.name}?download=01-descriptive-name)`,
      ),
    );

    expect(html).toContain(
      `href="${path}?download=01-descriptive-name&amp;fileExpires=1&amp;fileSig=x"`,
    );
  } finally {
    lookup.mockRestore();
  }
});

it("downloads a file named in the link label even without a query", async () => {
  signingState = "signed";
  const html = await render(
    `[My clip.mp4](${signedVideo}) [clip.mp4](${signedVideo}) [Wrong extension.webm](${signedVideo}) [Preview](${signedVideo})`,
  );
  expect(html).toContain(
    `href="${signedVideo.replaceAll("&", "&amp;")}&amp;download=my-clip.mp4"`,
  );
  expect(html).toContain('download="my-clip.mp4"');
  expect(html).toContain('download="clip.mp4"');
  expect(html).toContain('download="wrong-extension.mp4"');
  expect(html).toContain(`href="${signedVideo.replaceAll("&", "&amp;")}"`);
});

it("renders no file link or video source while the signed link is pending", async () => {
  signingState = "pending";
  const html = await render(`[the file](${chatVideo}) ![clip](${chatVideo})`);
  expect(html).toContain("the file");
  expect(html).not.toContain(`href="${chatVideo}`);
  expect(html).not.toContain(`src="${chatVideo}`);
});

it("links Cortex paths in prose, inline code and markdown, and leaves code blocks and external URLs alone", async () => {
  const path = "/documents/reports/weekly.md";
  const download = `/api/en-GLOBAL/vibe/agent/cortex/read?download=true&path=${encodeURIComponent(path)}`;
  const html = await render(
    [
      `The report is at ${path}.`,
      `\`${path}\``,
      `[Weekly report](${path})`,
      `[Download](${download})`,
      `[External](https://example.com${path})`,
      ["```text", "/documents/sample.md", "```"].join("\n"),
    ].join("\n\n"),
  );

  expect(
    html.match(
      /href="\/[^/]+\/cortex\?path=%2Fdocuments%2Freports%2Fweekly\.md"/g,
    ),
  ).toHaveLength(3);
  // A download link hands over the file, never the list of files (T-276).
  expect(html).toContain(`href="${download.replaceAll("&", "&amp;")}"`);
  expect(html).toContain(`href="https://example.com${path}"`);
  expect(html).toContain("/documents/sample.md");
  expect(html).not.toContain("path=%2Fdocuments%2Fsample.md");
});

it("carries the current thread through the Cortex file link", async () => {
  pathname = "/en-GLOBAL/threads/private/7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e70";
  const html = await render("[Report](/documents/reports/weekly.md)");
  expect(html).toContain(`&amp;returnTo=${encodeURIComponent(pathname)}"`);
  pathname = "/";
});

it("rejects return destinations outside an existing chat route", () => {
  expect(cortexReturnThreadPath("en-GLOBAL", "//example.com")).toBeNull();
  expect(
    cortexReturnThreadPath("en-GLOBAL", "/en-GLOBAL/threads/private/new"),
  ).toBeNull();
  expect(
    cortexReturnThreadPath("en-GLOBAL", "/en-GLOBAL/threads/private/../cortex"),
  ).toBeNull();
});

it("shows a Cortex link in somebody else's message as not available", async () => {
  const { Markdown, MarkdownFileLinkProvider } = await import("./markdown");
  const link = "[the report](/documents/report.csv)";
  const renderAs = (others: string[]): string =>
    renderToStaticMarkup(
      <LoggerProvider locale="en-US">
        <MarkdownFileLinkProvider othersMessageIds={new Set(others)}>
          <Markdown content={link} messageId="theirs" />
        </MarkdownFileLinkProvider>
      </LoggerProvider>,
    );
  expect(renderAs(["theirs"])).toContain('aria-disabled="true"');
  expect(renderAs(["theirs"])).not.toContain("href=");
  expect(renderAs([])).toContain("href=");
});
