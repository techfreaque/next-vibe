import { describe, expect, it, spyOn } from "bun:test";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { chatMediaLister, resolveChatMedia } from "../../../platforms/ai/chat-arguments";
import { completeNamedTargetInput } from "../../../platforms/ai/tools-loader";
import { ChatFileRepository } from "../threads/files/[threadId]/[filename]/repository";
import { ChatMediaNames, startChatMediaNames, withStoredLinks } from "./chat-media-names";
import * as ownerIndex from "./owner-index/index-store";
import { buildStorageFilePath } from "./storage-url";

const origin = "11111111-1111-4111-8111-111111111111";
const other = "22222222-2222-4222-8222-222222222222";
const logger = createEndpointLogger(false, "en-GLOBAL");
const viewer: JwtPayloadType = {
  isPublic: true,
  leadId: "33333333-3333-4333-8333-333333333333",
  roles: [UserPermissionRole.PUBLIC],
};

function names(): ChatMediaNames {
  return new ChatMediaNames(viewer, "en-GLOBAL", logger, true);
}

describe("chat media names", () => {
  const inline = (letter: string): string =>
    `data:image/png;base64,${Buffer.from(letter.repeat(32)).toString("base64")}`;

  it("tells the model which files exist, newest first, with the user's own names", async () => {
    const registry = names();
    expect(registry.modelNote()).toContain("Files in this chat: none.");
    const upload = async (filename: string, letter: string): Promise<string> => {
      const file = await registry.attachment({
        url: inline(letter),
        filename,
        mimeType: "image/png",
      });
      return file?.name ?? "";
    };
    const beach = await upload("beach.png", "a");
    const dog = await upload('my "dog".png', "b");
    const lines = registry.modelNote().split("\n").slice(1);
    expect(lines).toEqual([
      `- ${dog} (image, uploaded as "my \\"dog\\".png")`,
      `- ${beach} (image, uploaded as "beach.png")`,
    ]);
    const lister = async (): Promise<ReturnType<ChatMediaNames["files"]>> => registry.files();
    for (const [sent, expected] of [
      ["latest", inline("b")],
      ["the latest image", inline("b")],
      ["beach.png", inline("a")],
      ["/uploads/beach.png", inline("a")],
      [`[Attachment 1 of 2, image: ${beach}]`, inline("a")],
    ]) {
      expect(await resolveChatMedia("generate_image", { inputMediaUrl: sent }, lister)).toEqual({
        input: { inputMediaUrl: expected },
        issues: [],
      });
    }
    // A stored call holds the bytes; the model reads the name, and an old
    // argument does not make its file the newest one.
    expect(
      await registry.modelJson({ input: { inputMediaUrl: inline("a") } }, true),
    ).toEqual({ input: { inputMediaUrl: beach } });
    expect(registry.modelNote().split("\n")[1]).toContain(dog);
    // Sent again: it is the newest one now.
    await upload("beach.png", "a");
    expect(registry.files()[0]?.name).toBe(beach);
  });

  it("still refuses a name no file has, and latest without any file", async () => {
    const registry = names();
    for (const sent of ["latest", "IMG_2041.jpg", "/uploads/IMG_2041.jpg"]) {
      const result = await resolveChatMedia("generate_image", { inputMediaUrl: sent }, async () => registry.files());
      expect(result.input).toEqual({ inputMediaUrl: sent });
      expect(result.issues).toHaveLength(1);
    }
  });

  it("counts an attachment whose bytes the browser no longer sends", async () => {
    const chat = names();
    const dropped = { url: "", filename: "a.png", mimeType: "image/png" };
    expect(await chat.attachment(dropped)).toBeNull();
    expect(await chat.attachment(dropped)).toBeNull();
    expect(chat.files()).toHaveLength(0);
    expect(chat.unreadableAttachmentCount).toBe(1);
  });

  it("says nothing to a model that can call no media tool", () => {
    expect(new ChatMediaNames(viewer, "en-GLOBAL", logger, false).modelNote()).toBe("");
  });

  it("keeps a download name when publishing a tool result as a link", async () => {
    const filename = "44444444-4444-4444-8444-444444444444.webp";
    const path = buildStorageFilePath(origin, filename);
    const lookup = spyOn(ChatFileRepository, "getFileSourceWithReason").mockResolvedValue({
      source: { threadId: origin, filename, contentType: "image/webp" },
    });
    try {
      const registry = names();
      const file = await registry.made(path);
      expect(file?.name).toEndWith(".webp");
      const name = file?.name ?? "";
      for (const [source, expected] of [
        [`[Download](${name}?download=01-descriptive-name)`, `[Download](${path}?download=01-descriptive-name)`],
        [`[Download](<${name}?download=Über den Wolken> "WebP")`, `[Download](<${path}?download=Über den Wolken> "WebP")`],
        [`[Download](https://example.test/gens/${name}?download=a%26b%20c#preview)`, `[Download](${path}?download=a%26b%20c#preview)`],
        [`[View](${name})`, `[View](${path})`],
        [`[Download](${path}?download=old-name)`, `[Download](${path}?download=old-name)`],
      ]) {
        expect(await registry.answerText(source)).toBe(expected);
      }
    } finally {
      lookup.mockRestore();
    }
  });

  it.each([
    { label: "uploaded image", thread: origin, field: "inputMediaUrl", tool: "generate_image" },
    { label: "forked image", thread: other, field: "inputMediaUrl", tool: "crop_image" },
    { label: "shared image", thread: other, field: "inputMediaUrl", tool: "upscale_image" },
    { label: "public image", thread: origin, field: "fileUrl", tool: "describe_image" },
    { label: "image in a generated result", thread: origin, field: "url", tool: "agent-view-image" },
  ])("$label reaches $tool as the original authorized path", async ({ thread, field, tool }) => {
    const filename = "44444444-4444-4444-8444-444444444444.png";
    const path = buildStorageFilePath(thread, filename);
    const lookup = spyOn(ChatFileRepository, "getFileSourceWithReason").mockResolvedValue({
      source: { threadId: thread, filename, contentType: "image/png" },
    });
    try {
      const registry = names();
      const text = await registry.modelText(`Image: ${path}`);
      const shortName = text.slice("Image: ".length);
      expect(shortName).toMatch(/^[a-z]+-[a-z]+-[0-9a-f]{24}\.png$/);
      expect(shortName.length).toBeLessThan(path.length);
      expect(lookup).toHaveBeenCalledWith(
        { threadId: thread, filename },
        viewer,
        logger,
        "en-GLOBAL",
        // No request; the refusal receipt names this code path.
        undefined,
        "chat-history-media:text",
      );
      const result = await resolveChatMedia(
        tool,
        { [field]: shortName },
        async () => registry.files(),
      );
      expect(result).toEqual({ input: { [field]: path }, issues: [] });
      expect(await registry.answerText(`![Picture](${shortName})`)).toBe(`![Picture](${path})`);
      const prefixed = `https://example.test/gens/${shortName}`;
      expect(await registry.answerText(`![Picture](${prefixed})`)).toBe(`![Picture](${path})`);
      expect(await resolveChatMedia(tool, { [field]: prefixed }, async () => registry.files())).toEqual(result);
      expect(await names().modelText(path)).toBe(shortName);
    } finally {
      lookup.mockRestore();
    }
  });

  it("reports a missing chat file with the place its link was found (prod PPAl9MJJ996SJ9j5)", async () => {
    const lookup = spyOn(ChatFileRepository, "getFileSourceWithReason").mockResolvedValue({
      source: null,
      denialCode: "attachment-no-thread-or-metadata",
    });
    try {
      const pathOf = (): string => buildStorageFilePath(origin, `${crypto.randomUUID()}.png`);
      await names().attachment({ url: pathOf(), filename: "cat.png", mimeType: "image/png" });
      await names().made(pathOf());
      await names().modelText(`![Picture](${pathOf()})`);
      expect(lookup.mock.calls.map((call) => call[5])).toEqual([
        "chat-history-media:attachment",
        "chat-history-media:tool-result",
        "chat-history-media:text",
      ]);
      lookup.mockClear();
      const here = new ChatMediaNames(viewer, "en-GLOBAL", logger, true, "", origin);
      await here.modelText(pathOf());
      await here.modelText(buildStorageFilePath(crypto.randomUUID(), `${crypto.randomUUID()}.png`));
      expect(lookup.mock.calls.map((call) => call[5])).toEqual([
        "chat-history-media:text:this-chat",
        "chat-history-media:text:other-chat",
      ]);
    } finally {
      lookup.mockRestore();
    }
  });

  it("never looks up the example files of our own tool documentation (prod PPAl9MJJ996SJ9j5)", async () => {
    const lookup = spyOn(ChatFileRepository, "getFileSourceWithReason").mockResolvedValue({
      source: null,
      denialCode: "attachment-no-thread-or-metadata",
    });
    try {
      const registry = names();
      const stored = (filename: string): string =>
        buildStorageFilePath("7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e70", filename);
      // A stored tool-help answer, as every later turn of its chat reads it.
      expect(
        await registry.modelJson({
          examples: {
            requests: { default: { inputMediaUrls: [stored("a.png"), stored("b.png")] } },
            responses: { default: { imageUrl: stored("combined-image.png") } },
          },
        }),
      ).toEqual({
        examples: {
          requests: {
            default: { inputMediaUrls: ["https://example.com/a.png", "https://example.com/b.png"] },
          },
          responses: { default: { imageUrl: "https://example.com/combined-image.png" } },
        },
      });
      expect(await registry.made(stored("combined-image.png"))).toBeNull();
      expect(lookup).not.toHaveBeenCalled();
      expect(registry.files()).toEqual([]);
    } finally {
      lookup.mockRestore();
    }
  });

  it("documents no media tool with a storage path as its example", async () => {
    const own = /threads\/files\/[A-Za-z0-9_-]+\/[A-Za-z0-9_.-]+/g;
    const found: string[] = [];
    for await (const file of new Bun.Glob("**/definition.ts").scan({
      cwd: new URL("../../", import.meta.url).pathname,
    })) {
      const source = await Bun.file(new URL(`../../${file}`, import.meta.url)).text();
      for (const [link] of source.matchAll(own)) {
        if (!link.includes("550e8400-e29b-41d4-a716-446655440000")) {
          found.push(`${file}: ${link}`);
        }
      }
    }
    expect(found).toEqual([]);
  });

  it("looks up all links of one text side by side, each file once", async () => {
    let running = 0;
    let most = 0;
    const lookup = spyOn(ChatFileRepository, "getFileSourceWithReason").mockImplementation(
      async () => {
        running++;
        most = Math.max(most, running);
        await Bun.sleep(5);
        running--;
        return { source: null, denialCode: "attachment-no-thread-or-metadata" };
      },
    );
    try {
      const registry = names();
      const links = Array.from({ length: 5 }, () =>
        buildStorageFilePath(origin, `${crypto.randomUUID()}.png`),
      );
      const text = links.map((link) => `![x](${link})`).join(" ");
      expect(await registry.modelText(text)).toBe(
        links.map(() => "![x]([Media unavailable])").join(" "),
      );
      await registry.modelText(text);
      expect(lookup).toHaveBeenCalledTimes(5);
      expect(most).toBe(5);
    } finally {
      lookup.mockRestore();
    }
  });

  it("names thousands of links in a long text without reading it once per link", async () => {
    const lookup = spyOn(ChatFileRepository, "getFileSourceWithReason").mockResolvedValue({
      source: null,
      denialCode: "attachment-no-thread-or-metadata",
    });
    const replaceAll = spyOn(String.prototype, "replaceAll");
    try {
      const links = Array.from({ length: 2000 }, () =>
        buildStorageFilePath(origin, `${crypto.randomUUID()}.png`),
      );
      const line = (link: string): string => `![x](${link}) ${"word ".repeat(100)}`;
      const text = links.map(line).join("\n");
      replaceAll.mockClear();
      const result = await names().modelText(text);
      const passes = replaceAll.mock.contexts.filter((context) => String(context).length > 100_000);
      expect(passes.length).toBeLessThan(5);
      expect(result).toBe(links.map(() => line("[Media unavailable]")).join("\n"));
    } finally {
      replaceAll.mockRestore();
      lookup.mockRestore();
    }
  });

  it("keeps media addresses pasted by the user and registers readable files", async () => {
    const filename = "44444444-4444-4444-8444-444444444444.webp";
    const path = buildStorageFilePath(origin, filename);
    const lookup = spyOn(ChatFileRepository, "getFileSourceWithReason").mockResolvedValue({
      source: { threadId: origin, filename, contentType: "image/webp" },
    });
    try {
      const registry = names();
      const absolute = `https://example.test${path}?fileExpires=100&fileSig=example&download=photo.webp#preview`;
      const text = `Use ${absolute} or [the same file](${path}).`;
      expect(await registry.modelText(text, true)).toBe(text);
      expect(registry.files().map((file) => file.path)).toEqual([path]);
      expect(lookup).toHaveBeenCalledTimes(1);
    } finally {
      lookup.mockRestore();
    }
  });

  it("keeps mutable links and workspace paths as their original references", async () => {
    const registry = names();
    const url = "https://example.test/photo.jpg";
    const path = "/documents/exports/chart.png";
    const output = { imageUrl: url, outputFiles: [{ path }] };
    expect(await registry.modelJson(output)).toEqual(output);
    expect(await registry.modelText(`![Picture](${url})`)).toBe(`![Picture](${url})`);
    expect(registry.files()).toEqual([]);
  });

  it("returns an executable short media name from a Cortex save result", async () => {
    const filename = "44444444-4444-4444-8444-444444444444.png";
    const path = buildStorageFilePath(origin, filename);
    const lookup = spyOn(ChatFileRepository, "getFileSourceWithReason").mockResolvedValue({
      source: { threadId: origin, filename, contentType: "image/png" },
    });
    try {
      const registry = names();
      const note = "/documents/media/saved-picture.md";
      const link = `cortex:${origin}`;
      const markdown = `![Saved picture](${link})`;
      const result = await registry.modelJson({ mediaUrl: path, path: note, link: markdown });
      const shortName = registry.files()[0]?.name;
      expect(shortName).toMatch(/^[a-z]+-[a-z]+-[0-9a-f]{24}\.png$/);
      expect(result).toEqual({ mediaUrl: shortName, path: note, link: markdown });
      for (const url of [link, markdown]) {
        expect(await resolveChatMedia("agent-view-image", { url }, async () => registry.files())).toEqual({
          input: { url: path },
          issues: [],
        });
      }
      expect(await resolveChatMedia("crop_image", { inputMediaUrl: shortName }, async () => registry.files())).toEqual({
        input: { inputMediaUrl: path },
        issues: [],
      });
    } finally {
      lookup.mockRestore();
    }
  });

  it("opens the picture behind an owner's saved note using the normal file access check", async () => {
    const { CortexNodeType, CortexProtectionMode } = await import("../../cortex/enum");
    const cortex = await import("../../cortex/repository");
    const workspace = await import("../../cortex/_shared/workspace-files");
    const { resolveMediaSource } = await import("../../media/shared/media-generation");
    const owner = {
      isPublic: false,
      id: other,
      leadId: viewer.leadId,
      roles: [UserPermissionRole.CUSTOMER],
    } satisfies JwtPayloadType;
    const filename = "44444444-4444-4444-8444-444444444444.png";
    const mediaUrl = buildStorageFilePath(origin, filename);
    const note = "/memories/saved-picture.md";
    const timestamp = new Date();
    const getNode = spyOn(cortex, "getNode").mockResolvedValue({
      id: origin, userId: owner.id, path: note,
      nodeType: CortexNodeType.FILE, content: "Picture", size: 7,
      viewType: null, icon: null, frontmatter: { mediaUrl }, tags: [],
      sortOrder: 0, embedding: null, contentHash: null, syncPolicy: null,
      syncId: null, protectionMode: CortexProtectionMode.NONE, isDeleted: false,
      createdAt: timestamp, updatedAt: timestamp,
    });
    const getPreview = spyOn(workspace, "readWorkspaceMediaPreview").mockResolvedValue({
      url: mediaUrl, mimeType: "image/png", kind: "image", size: 3,
    });
    const bytes = Buffer.from([1, 2, 3]);
    const read = spyOn(ChatFileRepository, "getFile").mockResolvedValue({
      buffer: bytes, contentType: "image/png",
    });
    try {
      expect(await resolveMediaSource(note, viewer, logger, "en-GLOBAL")).toBeNull();
      expect(getNode).not.toHaveBeenCalled();
      expect(await resolveMediaSource(note, owner, logger, "en-GLOBAL")).toEqual({
        kind: "bytes", data: bytes, mimeType: "image/png",
      });
      expect(getNode).toHaveBeenCalledWith(owner.id, note);
      expect(read).toHaveBeenCalledWith({ threadId: origin, filename }, owner, logger, "en-GLOBAL", "resolve-media-reference");
      read.mockResolvedValue({ buffer: Buffer.alloc(0), contentType: "text/plain" });
      expect(await resolveMediaSource(note, owner, logger, "en-GLOBAL")).toBeNull();
    } finally {
      getNode.mockRestore();
      getPreview.mockRestore();
      read.mockRestore();
    }
  });

  it("uses the second incognito image as the first frame and keeps its name when history is resent", async () => {
    const registry = names();
    const first = { url: "", filename: "photo.jpg", mimeType: "image/jpeg", data: "AQID" };
    const second = { ...first, data: "BAUG" };
    const firstFile = await registry.attachment(first);
    const secondFile = await registry.attachment(second);
    if (!firstFile || !secondFile) {
      expect.unreachable("Both images have inline bytes");
      return;
    }
    expect(firstFile.name).not.toBe(secondFile.name);
    const repeatedFile = await names().attachment(second);
    expect(repeatedFile?.name).toBe(secondFile.name);
    expect(await resolveChatMedia(
      "generate_video",
      { frameReferences: [{ url: secondFile.name, role: "first" }] },
      async () => registry.files(),
    )).toEqual({
      input: { frameReferences: [{ url: "data:image/jpeg;base64,BAUG", role: "first" }] },
      issues: [],
    });
    const handedOff = registry.inlineHandoff(`Edit ${secondFile.name}`);
    expect(handedOff.map(({ name }) => name)).toEqual([secondFile.name]);
    expect(await handedOff[0]?.arrayBuffer()).toEqual(
      new Uint8Array([4, 5, 6]).buffer,
    );
    const outsideChat = await resolveChatMedia(
      "generate_image",
      { inputMediaUrl: secondFile.name },
      async () => [],
    );
    expect(outsideChat.issues).toHaveLength(1);
  });

  it("transfers only the selected authorized file to a connected video tool", async () => {
    const filename = "44444444-4444-4444-8444-444444444444.png";
    const path = buildStorageFilePath(origin, filename);
    const lookup = spyOn(ChatFileRepository, "getFileSourceWithReason").mockResolvedValue({
      source: { threadId: origin, filename, contentType: "image/png" },
    });
    const read = spyOn(ChatFileRepository, "getFile").mockResolvedValue({
      buffer: Buffer.from([1, 2, 3]),
      contentType: "image/png",
    });
    try {
      const registry = names();
      await registry.modelText(path);
      const input = {
        prompt: path,
        frameReferences: [{ url: path, role: "first" }],
      };
      expect(await registry.wireInput(input, ["frameReferences"])).toEqual({
        input: {
          prompt: path,
          frameReferences: [{ url: "data:image/png;base64,AQID", role: "first" }],
        },
        unavailable: [],
      });
      expect(await names().wireInput(input, ["frameReferences"])).toEqual({
        input,
        unavailable: [],
      });
      expect(read).toHaveBeenCalledTimes(1);
    } finally {
      lookup.mockRestore();
      read.mockRestore();
    }
  });

  it("refuses to name a stored file denied by the route", async () => {
    const filename = "44444444-4444-4444-8444-444444444444.png";
    const path = buildStorageFilePath(other, filename);
    const lookup = spyOn(ChatFileRepository, "getFileSourceWithReason").mockResolvedValue({
      source: null,
      denialCode: "attachment-access-denied",
    });
    try {
      const registry = names();
      expect(await registry.modelText(path)).toBe("[Media unavailable]");
      expect(registry.files()).toEqual([]);
    } finally {
      lookup.mockRestore();
    }
  });

  it("keeps each name across branch subsets and reverse loading order", async () => {
    const filename = "44444444-4444-4444-8444-444444444444.png";
    const first = buildStorageFilePath(origin, filename);
    const second = buildStorageFilePath(other, filename);
    const lookup = spyOn(ChatFileRepository, "getFileSourceWithReason")
      .mockImplementation(async (ref) => ({
        source: { ...ref, contentType: "image/png" },
      }));
    try {
      const both = names();
      const firstName = await both.modelText(first);
      const secondName = await both.modelText(second);
      expect(firstName).not.toBe(secondName);
      const reversed = names();
      expect(await reversed.modelText(second)).toBe(secondName);
      expect(await reversed.modelText(first)).toBe(firstName);
      const otherBranch = names();
      expect(await otherBranch.modelText(second)).toBe(secondName);
      const missing = await resolveChatMedia(
        "crop_image",
        { inputMediaUrl: firstName },
        async () => otherBranch.files(),
      );
      expect(missing.issues).toHaveLength(1);
      expect(missing.input).toEqual({ inputMediaUrl: firstName });
    } finally {
      lookup.mockRestore();
    }
  });

  it("finds the user's own file behind a name saved in another chat (prod XfHSECQkybbI262a)", async () => {
    const member: JwtPayloadType = {
      isPublic: false,
      id: "55555555-5555-4555-8555-555555555555",
      leadId: viewer.leadId,
      roles: [UserPermissionRole.CUSTOMER],
    };
    const filename = "44444444-4444-4444-8444-444444444444.png";
    const path = buildStorageFilePath(other, filename);
    const lookup = spyOn(ChatFileRepository, "getFileSourceWithReason").mockImplementation(async (ref) => ({
      source: { ...ref, contentType: "image/png" },
    }));
    const owned = spyOn(ownerIndex, "listStoredFilesByOwner").mockResolvedValue([
      {
        threadId: other,
        fileId: "44444444-4444-4444-8444-444444444444",
        filename,
        userId: member.id,
        leadId: null,
        updatedAt: new Date(),
      },
    ]);
    try {
      const name = await names().modelText(path);
      const toolExecutionContext = { ...makeHeadlessContext(undefined, undefined, "UTC"), threadId: origin };
      startChatMediaNames(toolExecutionContext, member, "en-GLOBAL", logger, true);
      const context = { user: member, logger, toolExecutionContext };
      const here = buildStorageFilePath(origin, "66666666-6666-4666-8666-666666666666.png");
      expect(
        await resolveChatMedia("concat_image", { imageUrls: [name, here] }, chatMediaLister(context)),
      ).toEqual({ input: { imageUrls: [path, here] }, issues: [] });
      const invented = `coral-perch-${"0".repeat(24)}.png`;
      const refused = await resolveChatMedia(
        "concat_image",
        { imageUrls: [name, invented] },
        chatMediaLister(context),
      );
      expect(refused.issues[0]?.message).toContain("No image file has the name of entry 2 in imageUrls.");
      expect(owned).toHaveBeenCalledWith({ userIds: [member.id], leadIds: [] });

      // A note keeps the link, so the next chat needs no lookup.
      const saved = await completeNamedTargetInput(
        "cortex-write",
        { path: "/documents/a.md", content: `![Cover](${name})` },
        context,
      );
      expect(saved.input["content"]).toBe(`![Cover](${path})`);
      // The model reads the name and sends it back as the text to find.
      expect(withStoredLinks(`![Cover](${name})`, `# A\n![Cover](${path})`)).toBe(`![Cover](${path})`);
      expect(withStoredLinks(`![Cover](${name})`, "# A")).toBe(`![Cover](${name})`);

      // An answer that shows the file by that name gets its link (prod
      // GLM 5.3 Uncensored 2026-12-31), also when the model built one from it.
      const fresh = new ChatMediaNames(member, "en-GLOBAL", logger, true);
      expect(await fresh.answerText(`![Cover](${name}) ![B](${invented})`)).toBe(`![Cover](${path}) ![B](${invented})`);
      const built = new ChatMediaNames(member, "en-GLOBAL", logger, true);
      expect(await built.answerText(`![Cover](${buildStorageFilePath(origin, name)})`)).toBe(`![Cover](${path})`);
    } finally {
      lookup.mockRestore();
      owned.mockRestore();
    }
  });
});
