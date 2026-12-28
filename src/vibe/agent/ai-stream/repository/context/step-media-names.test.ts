/**
 * An incognito picture is its own bytes. Whatever a finished step adds to the
 * prompt, they go to the model as a picture or as a name, never as text.
 */
import { describe, expect, it } from "bun:test";
import type { ModelMessage } from "ai";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { chatMediaNames, startChatMediaNames } from "../../../chat/storage/chat-media-names";
import {
  replaceInlineFiles,
  withoutInlineFiles,
} from "../../../chat/storage/inline-media";
import { nameStepMedia } from "./step-media-names";
import { nameToolOutput } from "./tool-output";

const uri = (type: string, fill: string): string =>
  `data:${type};base64,${Buffer.alloc(60_000, fill).toString("base64")}`;

function names(): NonNullable<ReturnType<typeof chatMediaNames>> {
  const context = rootlessToolExecutionContext();
  startChatMediaNames(
    context,
    {
      isPublic: true,
      leadId: "33333333-3333-4333-8333-333333333333",
      roles: [UserPermissionRole.PUBLIC],
    },
    defaultLocale,
    createEndpointLogger(false, defaultLocale),
    true,
  );
  const started = chatMediaNames(context);
  if (!started) {
    expect.unreachable("the turn has no names");
  }
  return started;
}

const call = (toolName: string, input: Record<string, unknown>): ModelMessage => ({
  role: "assistant",
  content: [{ type: "tool-call", toolCallId: "call-1", toolName, input }],
});

describe("a finished step in incognito", () => {
  it.each([
    ["view", "agent-view-image", { fileUrl: uri("image/jpeg", "a") }],
    ["edit", "execute-tool", { toolName: "generate_image", input: { prompt: "red", inputMediaUrl: uri("image/png", "b") } }],
    ["video from a picture", "generate_video", { frameReferences: [{ url: uri("image/png", "c"), role: "first" }] }],
    ["join", "concat_video", { videoUrls: [uri("video/mp4", "d"), uri("video/mp4", "e")] }],
    ["speech to text", "speech_to_text", { fileUrl: uri("audio/mpeg", "f") }],
  ])("%s: the next request names the file the call used", async (...[, tool, input]) => {
    const registry = names();
    const [sent] = await nameStepMedia([call(tool, input)], registry);
    const text = JSON.stringify(sent);
    expect(text).not.toContain("base64");
    expect(text.length).toBeLessThan(500);
    // The name stays usable: the next tool call resolves it to the same file.
    for (const file of registry.files()) {
      expect(text).toContain(file.name);
      expect(file.path).toStartWith("data:");
    }
    expect(registry.files().length).toBeGreaterThan(0);
  });

  it("names a file inside an error, and leaves other parts as they are", async () => {
    const registry = names();
    const messages: ModelMessage[] = [
      { role: "assistant", content: [{ type: "text", text: "Looking." }] },
      {
        role: "tool",
        content: [
          {
            type: "tool-result",
            toolCallId: "call-1",
            toolName: "crop_image",
            output: { type: "error-text", value: `cannot read ${uri("image/png", "g")} here` },
          },
        ],
      },
    ];
    const [said, failed] = await nameStepMedia(messages, registry);
    expect(said).toEqual(messages[0]);
    expect(JSON.stringify(failed)).toMatch(/cannot read [a-z]+-[a-z]+-[0-9a-f]{24}\.png here/);
    expect(await nameStepMedia(messages, undefined)).toEqual(messages);
  });

  it("shows a file inside a tool result or an answer by name", async () => {
    const picture = uri("image/png", "h");
    const registry = names();
    const output = await nameToolOutput(
      { type: "json", value: { html: `<img src="${picture}"><p>Text</p>`, pdf: uri("application/pdf", "i") } },
      registry,
    );
    expect(JSON.stringify(output)).toMatch(
      /<img src=\\"[a-z]+-[a-z]+-[0-9a-f]{24}\.png\\"><p>Text<\/p>/,
    );
    expect(JSON.stringify(output)).toContain("[application/pdf from this chat]");
    expect(await registry.modelText(`Done: ![sky](${picture})`)).toMatch(/^Done: !\[sky\]\([a-z-]+[0-9a-f]{24}\.png\)$/);
    // Without names (a token count, a history file) nothing is counted as text.
    expect(JSON.stringify(await nameToolOutput({ type: "json", value: { picture } }, undefined))).toBe(
      '{"type":"json","value":{"picture":"[image/png from this chat]"}}',
    );
  });

  it("keeps small icons and everything the user typed", async () => {
    const icon = "url(data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=)";
    const typed = `Change the title: <img src="${uri("image/png", "j")}">`;
    expect(withoutInlineFiles(icon)).toBe(icon);
    expect(await names().modelText(icon)).toBe(icon);
    expect(await names().modelText(typed, true)).toBe(typed);
  });

  it("replaces several files in one text and keeps the text between them", () => {
    const text = `a ${uri("image/png", "k")} b ${uri("audio/wav", "l")} c`;
    expect(replaceInlineFiles(text, (...[, type]) => `<${type}>`)).toBe("a <image/png> b <audio/wav> c");
  });
});
