import { describe, expect, it } from "bun:test";

import { mediaReferenceFormat } from "../../agent/ai-stream/repository/tools/media-reference-format";
import {
  normalizeExecuteToolArgs,
  renameToolFieldAliases,
} from "../../agent/ai-stream/repository/tools/execute-tool-args";
import { planImageCrop } from "../../agent/media/image-crop/plan";
import type { ChatMediaFile } from "./chat-arguments";
import {
  chatMediaFieldTexts,
  resolveChatMedia,
  takesChatMedia,
  withChatMediaExamples,
  withoutAbsentFiles,
  withCurrentChat,
  withoutUnsetUnknownFields,
} from "./chat-arguments";

const THREAD = "3f0c1b52-7f0e-4a52-9b8e-0d6f5a3c2b11";
const file = (name: string, mimeType: string): ChatMediaFile => ({
  path: `/api/en-US/agent/chat/threads/files/${THREAD}/${name}`,
  name,
  mimeType,
});
const cat = file("cat.png", "image/png");
const dog = file("dog.png", "image/png");
const song = file("song.mp3", "audio/mpeg");
const lists =
  (...files: ChatMediaFile[]) =>
  async (): Promise<ChatMediaFile[]> =>
    files;
const unread = async (): Promise<ChatMediaFile[]> => {
  expect.unreachable("a complete call reads no file list");
  return [];
};

describe("what a chat model reads about media fields", () => {
  it("knows every tool that opens a file (prod Jv7DOqFRCC7_SL1t: upscale_video was missing)", async () => {
    const media = `${import.meta.dir}/../../agent/media`;
    const missing: string[] = [];
    let found = 0;
    for await (const path of new Bun.Glob("*/definition.ts").scan(media)) {
      const text = await Bun.file(`${media}/${path}`).text();
      if (!text.includes("mediaUrlSchema")) {
        continue;
      }
      found += 1;
      const { default: definition } = await import(`${media}/${path}`);
      if (!definition.POST.aliases.some((alias: string) => takesChatMedia(alias))) {
        missing.push(path);
      }
    }
    expect(found).toBeGreaterThan(15);
    expect(missing).toEqual([]);
  });

  it("gives every media field one rule and no made-up file", () => {
    for (const [tool, field] of [
      ["generate_image", "inputMediaUrl"],
      ["describe_image", "fileUrl"],
      ["generate_video", "frameReferences"],
    ] as const) {
      const text = chatMediaFieldTexts(tool).get(field);
      expect(text).toContain("Files in this chat");
      expect(text).toContain("latest");
    }
    expect(chatMediaFieldTexts("web-search").size).toBe(0);
    expect(
      withChatMediaExamples("describe_image", {
        inputs: { default: { fileUrl: "https://example.com/a.png", context: "x" } },
        responses: { default: { imageUrl: "https://example.com/b.png" } },
      }),
    ).toEqual({ inputs: { default: { fileUrl: "latest", context: "x" } } });
  });
});

describe("media a tool call left out or misnamed", () => {
  it("asks the model to wait for dependent results and use an attachment directly", async () => {
    const image = { ...cat, name: "amber-fox-0123456789abcdef01234567.jpg" };
    const placeholder = "[path from first result]";
    const pending = await resolveChatMedia("crop_image", { inputMediaUrl: placeholder }, lists(image));
    expect(pending.input).toEqual({ inputMediaUrl: placeholder });
    expect(pending.issues[0]?.message).toContain("A media argument takes a file that exists");
    expect(pending.issues[0]?.message).toContain("Wait for each result");
    expect(await resolveChatMedia("crop_image", { inputMediaUrl: image.name }, lists(image))).toEqual({
      input: { inputMediaUrl: image.path },
      issues: [],
    });
  });

  it("accepts a chat media name as the Cortex save source", async () => {
    const image = { ...cat, name: "amber-fox-0123456789abcdef01234567.jpg" };
    for (const source of [image.name, `/uploads/${image.name}`]) {
      expect(await resolveChatMedia("cortex-save-media", { source }, lists(image)))
        .toEqual({ input: { source: image.path }, issues: [] });
    }
  });

  it("answers a made-up file name for cortex-save-media with the real files (prod kFSV7ruu)", async () => {
    const sent = { source: "clip.mp4" };
    const listed = await resolveChatMedia("cortex-save-media", sent, lists(cat));
    expect(listed.input).toBe(sent);
    expect(listed.issues[0]?.message).toContain(
      "No file here has the name in source.",
    );
    expect(listed.issues[0]?.message).toContain(cat.name);
    const none = await resolveChatMedia("cortex-save-media", sent, lists());
    expect(none.issues[0]?.message).toContain("This chat has no file to save");
    // A link or an id is the handler's to open.
    for (const source of ["https://example.com/clip.mp4", "cortex-note"]) {
      expect(
        (await resolveChatMedia("cortex-save-media", { source }, lists())).issues,
      ).toEqual([]);
    }
  });

  it("takes the only file of the right type for a required source", async () => {
    const { input, issues } = await resolveChatMedia(
      "describe_image",
      { context: "colours" },
      lists(cat, song),
    );
    expect(input).toEqual({ context: "colours", fileUrl: cat.path });
    expect(issues).toEqual([]);
  });

  it("lists the chat's files when several fit, and guesses none", async () => {
    const sent = { context: "colours" };
    const { input, issues } = await resolveChatMedia(
      "describe_image",
      sent,
      lists(cat, dog, song),
    );
    expect(input).toBe(sent);
    expect(issues).toHaveLength(1);
    expect(issues[0]?.field).toBe("fileUrl");
    expect(issues[0]?.message).toContain(cat.path);
    expect(issues[0]?.message).toContain(dog.path);
    expect(issues[0]?.message).not.toContain(song.path);
  });

  it("resolves a name one stored file carries", async () => {
    const { input, issues } = await resolveChatMedia(
      "generate_image",
      { prompt: "add a hat", inputMediaUrl: "Dog.PNG" },
      lists(cat, dog),
    );
    expect(input).toEqual({ prompt: "add a hat", inputMediaUrl: dog.path });
    expect(issues).toEqual([]);
  });

  it("knows a file by the start of its short name when the rest was miscopied", async () => {
    const image = { ...cat, name: "hazel-boar-19b5bcbe77fc55b8d2105716.png" };
    const resolved = async (
      name: string,
    ): Promise<Awaited<ReturnType<typeof resolveChatMedia>>> =>
      await resolveChatMedia("upscale_image", { inputMediaUrl: name }, lists(image, dog));
    for (const slip of [
      "hazel-boar-19b5bcbe77fc55b8d210716.png",
      "hazel-boar-19b5bcbe77fc55b8d2105717.png",
      "hazel-boar-19b5bcbe77fc55b8d2105716.jpeg",
    ]) {
      expect(await resolved(slip)).toEqual({
        input: { inputMediaUrl: image.path },
        issues: [],
      });
    }
    expect((await resolved("hazel-boar-20b5bcbe77fc55b8d2105716.png")).issues).toHaveLength(1);
  });

  it("resolves a quoted original media filename only when it names one file", async () => {
    const reference = { ...dog, originalName: 'Dog in "snow".png' };
    const audio = { ...song, originalName: "Chapter one.mp3" };
    for (const [tool, field, sent, expected] of [
      ["generate_image", "inputMediaUrl", JSON.stringify(reference.originalName), reference],
      ["describe_audio", "fileUrl", "`Chapter one.mp3`", audio],
    ] as const) {
      expect(
        await resolveChatMedia(tool, { [field]: sent }, lists(reference, audio)),
      ).toEqual({ input: { [field]: expected.path }, issues: [] });
    }

    const ambiguous = { fileUrl: "`Chapter one.mp3`" };
    const duplicate = { ...file("other.mp3", "audio/mpeg"), originalName: audio.originalName };
    const refused = await resolveChatMedia("describe_audio", ambiguous, lists(audio, duplicate));
    expect(refused.input).toBe(ambiguous);
    expect(refused.issues).toHaveLength(1);
  });

  it("does not take a made-up label for the chat's only image", async () => {
    const { issues } = await resolveChatMedia(
      "generate_image",
      { prompt: "add a hat", inputMediaUrl: "ImageUrl9" },
      lists(cat),
    );
    expect(issues[0]?.message).toContain(cat.path);
  });

  it("finds a stored file behind a link that opens nothing here", async () => {
    const { input } = await resolveChatMedia(
      "generate_image",
      { prompt: "add a hat", inputMediaUrl: "sandbox:/mnt/data/cat.png" },
      lists(cat, dog),
    );
    expect(input).toEqual({ prompt: "add a hat", inputMediaUrl: cat.path });
  });

  it("does not override the media type explicitly requested by a latest alias", async () => {
    const sent = { fileUrl: "latest audio" };
    const result = await resolveChatMedia("describe_image", sent, lists(cat, song));
    expect(result.input).toBe(sent);
    expect(result.issues[0]?.message).toContain(cat.path);
  });

  it("answers a made-up example.com link with the chat's real picture", async () => {
    const { issues } = await resolveChatMedia(
      "generate_image",
      {
        prompt: "add a hat",
        inputMediaUrl: "https://example.com/original-image.jpg",
      },
      lists(cat),
    );
    expect(issues[0]?.message).toContain(cat.path);
    const none = await resolveChatMedia(
      "describe_image",
      { fileUrl: "https://files.example.com/photo.jpg" },
      lists(),
    );
    expect(none.issues[0]?.message).toContain("This chat holds no image file");
  });

  it("never picks a track for a merge that names none", async () => {
    const sent = { inputVideoUrl: "https://cdn.example.test/a.mp4" };
    const result = await resolveChatMedia("mux_video_audio", sent, unread);
    expect(result.input).toBe(sent);
  });

  it("says when the chat holds no such file", async () => {
    const { issues } = await resolveChatMedia("describe_audio", {}, lists(cat));
    expect(issues[0]?.message).toContain("This chat holds no audio file");
  });

  it("tells a new picture to drop a reference that does not exist", async () => {
    // Prod 0XaqUIPL: the model was also told to change to an editing model.
    const sent = { prompt: "a cat", inputMediaUrl: "the cat from before" };
    const none = await resolveChatMedia("generate_image", sent, lists());
    expect(none.issues[0]?.message).toContain("leave inputMediaUrl out");
    expect(withoutAbsentFiles(sent, none.issues)).toEqual({ prompt: "a cat" });
    // With a picture in the chat the reference is meant: the model rule stays.
    const one = await resolveChatMedia("generate_image", sent, lists(cat));
    expect(withoutAbsentFiles(sent, one.issues)).toBe(sent);
  });

  it("takes the link out of markdown, quotes, or padding", async () => {
    for (const [sent, link] of [
      [
        "[image](https://cdn.example.test/cat.png?a=1)",
        "https://cdn.example.test/cat.png?a=1",
      ],
      [` ${cat.path} `, cat.path],
      [`\`${cat.path}\``, cat.path],
      [`<${cat.path}>`, cat.path],
      [`"${cat.path}"`, cat.path],
    ]) {
      const { input, issues } = await resolveChatMedia(
        "describe_image",
        { fileUrl: sent ?? "" },
        unread,
      );
      expect(input).toEqual({ fileUrl: link });
      expect(issues).toEqual([]);
    }
  });

  it("leaves a new image and a complete call alone", async () => {
    const drawn = { prompt: "a cat" };
    expect(
      (await resolveChatMedia("generate_image", drawn, unread)).input,
    ).toBe(drawn);
    const linked = { fileUrl: "https://cdn.example.test/cat.png" };
    expect(
      (await resolveChatMedia("describe_image", linked, unread)).input,
    ).toBe(linked);
  });

  it("resolves frame references one by one", async () => {
    const { input, issues } = await resolveChatMedia(
      "generate_video",
      {
        prompt: "run",
        frameReferences: [
          { url: "cat.png", role: "first" },
          { url: "made-up.png", role: "last" },
        ],
      },
      lists(cat, dog),
    );
    expect(input).toEqual({
      prompt: "run",
      frameReferences: [
        { url: cat.path, role: "first" },
        { url: "made-up.png", role: "last" },
      ],
    });
    expect(issues[0]?.field).toBe("frameReferences");
    expect(issues[0]?.message).toContain(
      "No image file here has the name in frameReferences[].url",
    );
    // Prod EhLzeJ_j: a start frame made up in a chat without any picture.
    const none = await resolveChatMedia(
      "generate_video",
      {
        prompt: "run",
        frameReferences: [
          { url: "https://example.com/start.jpg", role: "first" },
        ],
      },
      lists(),
    );
    expect(none.issues[0]?.message).toContain("leave frameReferences out");
  });

  it("explains a bracketed image placeholder and logs only its format", async () => {
    const sent = { inputMediaUrl: "[image ID]" };
    const refused = await resolveChatMedia("generate_image", sent, lists(cat));

    expect(refused.input).toEqual(sent);
    expect(refused.issues[0]?.message).toContain(
      "Replace the bracketed placeholder in inputMediaUrl",
    );
    expect(mediaReferenceFormat(sent, "inputMediaUrl")).toBe(
      "bracketed-placeholder",
    );
  });

  it("asks the model to replace a video frame placeholder before dispatch", async () => {
    const sent = {
      frameReferences: [{ url: "[first frame URL]", role: "first" }],
    };
    const refused = await resolveChatMedia("generate_video", sent, lists(cat));

    expect(refused.input).toEqual(sent);
    expect(refused.issues[0]?.message).toContain(cat.path);
    expect(refused.issues[0]?.message).toContain(
      "Replace the bracketed placeholder in frameReferences[].url",
    );
    expect(refused.issues[0]?.message).toContain("wait for that result first");
    expect(
      await resolveChatMedia(
        "generate_video",
        { frameReferences: [{ url: cat.name, role: "first" }] },
        lists(cat),
      ),
    ).toEqual({
      input: { frameReferences: [{ url: cat.path, role: "first" }] },
      issues: [],
    });
  });

  it("uses the latest eligible file for each video frame role and typed alias", async () => {
    const clip = file("clip.mp4", "video/mp4");
    const sent = {
      frameReferences: [
        { url: "latest", role: "first" },
        { url: "latest", role: "reference" },
        { url: "latest photo", role: "reference" },
        { url: "latest clip", role: "reference" },
        { url: clip.name, role: "last" },
      ],
    };
    const listFiles = lists(clip, dog, cat);
    expect(await resolveChatMedia("generate_video", sent, listFiles)).toEqual({
      input: {
        frameReferences: [
          { url: dog.path, role: "first" },
          { url: dog.path, role: "reference" },
          { url: dog.path, role: "reference" },
          { url: clip.path, role: "reference" },
          { url: clip.name, role: "last" },
        ],
      },
      issues: [{ field: "frameReferences", message: expect.stringContaining(dog.path) }],
    });
  });
});

describe("fields with one reading", () => {
  it("treats crop width and height aliases as the box when they are the only dimensions", () => {
    const args = { inputMediaUrl: "amber-fox-0123456789abcdef01234567.jpg", x: 16, y: 16, width: 320, height: 240 };
    const expected = { inputMediaUrl: "amber-fox-0123456789abcdef01234567.jpg", x: 16, y: 16, cropWidth: 320, cropHeight: 240 };
    expect(renameToolFieldAliases("crop_image", Object.keys(expected), args)).toEqual(expected);
    expect(normalizeExecuteToolArgs({ toolName: "crop_image", input: args })).toEqual({
      toolName: "crop_image", input: expected,
    });
    const withCropSize = { ...args, cropHeight: 200 };
    const withTargetSize = { ...args, targetWidth: 240 };
    expect(renameToolFieldAliases("crop_image", null, withCropSize)).toBe(withCropSize);
    expect(renameToolFieldAliases("crop_image", null, withTargetSize)).toBe(withTargetSize);
    expect(renameToolFieldAliases("other_image_tool", null, args)).toBe(args);
  });

  it("keeps the crop box within the actual source dimensions", () => {
    const source = { width: 480, height: 288 };
    const options = { x: 16, y: 16, ratio: null, fit: "crop" } as const;
    expect(
      planImageCrop(source, { ...options, cropWidth: 320, cropHeight: 240 }),
    ).toMatchObject({ ok: true, width: 320, height: 240 });
    expect(
      planImageCrop(source, { ...options, cropWidth: 480, cropHeight: 480 }),
    ).toEqual({ ok: false, reason: "boxOutside" });
  });

  it("keeps the start of a preview that is too long to store", () => {
    const { description } = renameToolFieldAliases("rename-thread", null, {
      title: "Trip",
      description: "a".repeat(1200),
    });
    expect(description).toBe(`${"a".repeat(999)}…`);
  });

  it("drops a count and an order from the complete model list", () => {
    expect(
      renameToolFieldAliases("models", null, {
        limit: 15,
        sortBy: "price",
        modelType: "image",
      }),
    ).toEqual({ modelType: "image" });
  });

  it("reads days and limit of the credit history", () => {
    const from = new Date(Date.now() - 30 * 86_400_000)
      .toISOString()
      .slice(0, 10);
    expect(
      renameToolFieldAliases("credits-history", null, { days: 30, limit: 200 }),
    ).toEqual({ from, paginationInfo: { limit: 200 } });
    const both = { days: 30, from: "2026-12-01" };
    expect(renameToolFieldAliases("credits-history", null, both)).toEqual(both);
  });

  it("keeps an audio format the tool cannot write", () => {
    expect(
      renameToolFieldAliases("concat_audio", null, { format: "mp3" }),
    ).toEqual({});
    expect(
      renameToolFieldAliases("concat_audio", null, { format: "wav" }),
    ).toEqual({ format: "wav" });
  });

  it("unwraps a run_code call sent as its own arguments", () => {
    expect(
      normalizeExecuteToolArgs({
        toolName: "run_code",
        arguments: { id: "a", input: { code: "print(1)" } },
      }),
    ).toEqual({ toolName: "run_code", input: { code: "print(1)" } });
  });

  it("drops an outer field only when input repeats it exactly", () => {
    const input = { skill: "thea", prompt: "hi" };
    expect(
      normalizeExecuteToolArgs({ toolName: "ai-run", skill: "thea", input }),
    ).toEqual({ toolName: "ai-run", input });
    const conflict = { toolName: "ai-run", skill: "other", input };
    expect(normalizeExecuteToolArgs(conflict)).toEqual(conflict);
  });

  it('drops a field the tool does not have only when it is empty or "auto"', () => {
    const known = (): string[] => ["toolName", "query", "category"];
    for (const [sent, kept] of [
      [
        { toolName: "generate_image", input: {} },
        { toolName: "generate_image" },
      ],
      [{ query: "image", "query>": null }, { query: "image" }],
      [{ query: "image", provider: "auto" }, { query: "image" }],
    ]) {
      expect(withoutUnsetUnknownFields(known, sent ?? null)).toEqual(
        kept ?? null,
      );
    }
    // Own empty fields, limits and real values are the tool's to judge.
    for (const sent of [
      { query: null, category: {} },
      { query: "image", availableTools: [] },
      { query: "image", note: "" },
      { query: "image", provider: "brave" },
      { query: "auto" },
      { toolName: "describe_image", input: { fileUrl: "a.png" } },
    ]) {
      expect(withoutUnsetUnknownFields(known, sent)).toBe(sent);
    }
  });
});

describe("reading messages without naming a chat", () => {
  it("means the current chat", () => {
    for (const tool of ["thread-messages", "vibe_agent_chat_threads_threadId_messages_search_GET"]) {
      expect(withCurrentChat(tool, { limit: 5 }, "t1")).toEqual({
        limit: 5,
        threadId: "t1",
      });
    }
    const named = { threadId: "t2" };
    expect(withCurrentChat("thread-messages", named, "t1")).toBe(named);
  });
});

describe("joining files", () => {
  it("names the chat's files when a call sends too few", async () => {
    for (const sent of [{}, { imageUrls: [] }, { imageUrls: [cat.path] }]) {
      const { issues } = await resolveChatMedia("concat_image", sent, lists(cat, dog));
      expect(issues[0]?.field).toBe("imageUrls");
      expect(issues[0]?.message).toContain("joins two or more files");
      expect(issues[0]?.message).toContain(dog.name);
    }
    const one = await resolveChatMedia("concat_image", {}, lists(cat));
    expect(one.issues[0]?.message).toContain("ask the user for another");
  });

  it("lets a video join start from one clip", async () => {
    const clip = file("clip.mp4", "video/mp4");
    const { issues } = await resolveChatMedia("concat_video", { videoUrls: [clip.path] }, lists(clip));
    expect(issues).toEqual([]);
  });
});
