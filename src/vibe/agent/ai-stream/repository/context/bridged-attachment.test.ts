/**
 * Bridged attachment descriptions are cached per attachment and reused on
 * later turns (regression: the same audio was re-described every turn, the
 * new description contradicted the model's earlier answer, and each turn
 * paid for another bridge call).
 */

import type { ModelMessage } from "ai";
import { describe, expect, it, spyOn } from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import type { ChatMessage } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import {
  chatMediaNames,
  startChatMediaNames,
} from "../../../chat/storage/chat-media-names";
import { buildStorageFilePath } from "../../../chat/storage/storage-url";
import { ChatFileRepository } from "../../../chat/threads/files/[threadId]/[filename]/repository";
import type { AgentEnvAvailability } from "../../../env-availability";
import { ApiProvider } from "../../../models/models";
import { chatModelOptionsPool, getChatModelById } from "../../models";
import { ChatModelId } from "../../models-definitions";
import type { MessageVariant } from "../core/modality-resolver";
import {
  attachmentsOverNativeCap,
  capModelMessageImages,
  rememberAnnouncedImageCap,
  supportsAttachmentNatively,
} from "./attachments";
import {
  attachmentIdOfPart,
  attachmentPartNeedsBridge,
  attachmentPartOptions,
  cachedAttachmentDescription,
  incognitoAttachmentId,
  isOverNativeCapPart,
} from "./bridged-attachment";
import { toAiSdkMessages } from "./convert";

function variant(content: string, attachmentId?: string): MessageVariant {
  return {
    modality: "text",
    content,
    modelId: ChatModelId.DEEPSEEK_V4_1_FLASH,
    createdAt: "2026-11-16T00:00:00.000Z",
    bridgeType: "stt",
    ...(attachmentId ? { attachmentId } : {}),
  };
}

function userMessage(
  attachments: NonNullable<ChatMessage["metadata"]>["attachments"],
  variants: MessageVariant[],
): ChatMessage {
  return {
    id: "00000000-0000-4000-8000-0000000000a1",
    threadId: "00000000-0000-4000-8000-0000000000a0",
    role: ChatMessageRole.USER,
    content: "Describe the attachments.",
    parentId: null,
    sequenceId: null,
    authorId: null,
    authorName: null,
    isAI: false,
    model: null,
    skill: null,
    errorType: null,
    errorMessage: null,
    errorCode: null,
    metadata: { attachments, variants },
    upvotes: 0,
    downvotes: 0,
    createdAt: new Date(1_700_000_000_000),
    updatedAt: new Date(1_700_000_000_000),
  };
}

const audio = {
  id: "att-audio",
  url: "https://example.invalid/never-fetched.mp3",
  filename: "song.mp3",
  mimeType: "audio/mpeg",
  size: 10,
};
const video = {
  id: "att-video",
  url: "https://example.invalid/never-fetched.mp4",
  filename: "clip.mp4",
  mimeType: "video/mp4",
  size: 10,
};

describe("cachedAttachmentDescription", () => {
  it("picks the variant tagged with the attachment id", () => {
    const variants = [
      variant("audio text", "att-audio"),
      variant("video text", "att-video"),
    ];
    expect(cachedAttachmentDescription(variants, "att-video", 2)).toBe(
      "video text",
    );
    expect(cachedAttachmentDescription(variants, "att-other", 2)).toBeNull();
  });

  it("uses an untagged legacy variant only for a single attachment", () => {
    const variants = [variant("legacy text")];
    expect(cachedAttachmentDescription(variants, "att-audio", 1)).toBe(
      "legacy text",
    );
    expect(cachedAttachmentDescription(variants, "att-audio", 2)).toBeNull();
  });

  it("round-trips the attachment id through part options", () => {
    expect(
      attachmentIdOfPart({ providerOptions: attachmentPartOptions("att-x") }),
    ).toBe("att-x");
    expect(attachmentIdOfPart({})).toBeUndefined();
  });
});

describe("toAiSdkMessages reuses cached bridge descriptions", () => {
  it("injects each attachment's own description and never refetches the file", async () => {
    const textOnly = getChatModelById(ChatModelId.DEEPSEEK_V4_1_FLASH);
    expect(textOnly.inputs.includes("audio")).toBe(false);
    const result = await toAiSdkMessages(
      [
        userMessage(
          [audio, video],
          [
            variant("lo-fi hip-hop, 88 BPM", "att-audio"),
            variant("a spinning cube", "att-video"),
          ],
        ),
      ],
      createEndpointLogger(false, defaultLocale),
      "UTC",
      DefaultFolderId.PRIVATE,
      textOnly,
      false,
      rootlessToolExecutionContext(),
    );
    const serialized = JSON.stringify(result);
    expect(serialized).toContain(
      "[audio attachment - system-injected audio description (you cannot see the raw file)]:\\nlo-fi hip-hop, 88 BPM",
    );
    expect(serialized).toContain(
      "[video attachment - system-injected vision description (you cannot see the raw file)]:\\na spinning cube",
    );
    expect(serialized).not.toContain('"type":"file"');
  });
});

describe("text-only models never get raw images", () => {
  // Prod 2026-11-30: Artemis 31B was flagged image-capable (NanoGPT lists its
  // Gemma 4 base as vision), so a later turn in a thread whose first turn had
  // already bridged the image sent the raw image instead, and NanoGPT failed
  // with "No available route for this model supports non-text media input".
  const image = {
    id: "att-image",
    url: "https://example.invalid/never-fetched.png",
    filename: "picture.png",
    mimeType: "image/png",
    size: 10,
  };

  it("retired Artemis 31B has no active route", () => {
    const routes = chatModelOptionsPool.filter(
      (option) => option.id === ChatModelId.DRUMMER_ARTEMIS_31B,
    );
    expect(routes).toHaveLength(0);
  });

  it("Artemis 31B is never picked as a vision bridge", async () => {
    const { filterImageVisionModels } = await import("../../vision-models");
    const everything: AgentEnvAvailability = {
      openRouter: true,
      claudeCode: false,
      voice: false,
      braveSearch: false,
      mojeekSearch: false,
      yepSearch: false,
      kagiSearch: false,
      anySearch: false,
      uncensoredAI: true,
      freedomGPT: false,
      gabAI: false,
      veniceAI: true,
      nanoGPT: true,
      scrappey: false,
      openAiImages: false,
      openAiStt: false,
      replicate: false,
      falAi: false,
      modelsLab: false,
      edenAiStt: false,
      deepgram: false,
      openAiTts: false,
      edenAiTts: false,
      elevenlabs: false,
      unbottledSystem: true,
      unbottledForce: false,
    };
    const pool = filterImageVisionModels(
      null,
      {
        isPublic: true,
        leadId: "00000000-0000-4000-8000-000000000001",
        roles: [UserPermissionRole.PUBLIC],
      },
      everything,
    );
    expect(pool.length).toBeGreaterThan(0);
    expect(pool.map((option) => option.id)).not.toContain(
      ChatModelId.DRUMMER_ARTEMIS_31B,
    );
  });

  it("an earlier image reaches a text-only model as the stored vision description", async () => {
    const textOnly = getChatModelById(ChatModelId.UNCENSORED_LM_V1_2);
    expect(supportsAttachmentNatively(image, textOnly)).toBe(false);
    const visionVariant: MessageVariant = {
      ...variant("a red bicycle against a brick wall"),
      bridgeType: "vision",
    };
    const result = await toAiSdkMessages(
      [userMessage([image], [visionVariant])],
      createEndpointLogger(false, defaultLocale),
      "UTC",
      DefaultFolderId.PRIVATE,
      textOnly,
      false,
      rootlessToolExecutionContext(),
    );
    const serialized = JSON.stringify(result);
    expect(serialized).toContain(
      "[image attachment - system-injected vision description (you cannot see the raw file)]:\\na red bicycle against a brick wall",
    );
    expect(serialized).not.toContain('"type":"image"');
    expect(serialized).not.toContain('"type":"file"');
  });
});

it("supplies Qwen with ordered media names that resolve to the exact attached images", async () => {
  const threadId = "00000000-0000-4000-8000-0000000000a0";
  const firstUrl = buildStorageFilePath(threadId, "first.png");
  const secondUrl = buildStorageFilePath(threadId, "second.png");
  const png = "iVBORw0KGgo=";
  const inlineImage = `data:image/png;base64,${png}`;
  const attachments = [
    {
      ...imageAttachment("first.png", png),
      url: `https://storage.invalid${firstUrl}?credential=fixture`,
    },
    { ...imageAttachment("second.png", png), url: secondUrl },
    imageAttachment("pending.png", png),
  ];
  const logger = createEndpointLogger(false, defaultLocale);
  const context = rootlessToolExecutionContext();
  const user = {
    isPublic: true as const,
    leadId: "00000000-0000-4000-8000-000000000001",
    roles: [UserPermissionRole.PUBLIC],
  };
  startChatMediaNames(context, user, defaultLocale, logger);
  const lookup = spyOn(
    ChatFileRepository,
    "getFileSourceWithReason",
  ).mockImplementation(async (ref) => ({
    source: { ...ref, contentType: "image/png" },
  }));

  try {
    const converted = await toAiSdkMessages(
      [userMessage(attachments, [])],
      logger,
      "UTC",
      DefaultFolderId.PRIVATE,
      getChatModelById(ChatModelId.QWEN_3_8_27B_UNCENSORED),
      false,
      context,
    );

    expect(lookup.mock.calls.map(([ref, actor]) => ({ ref, actor }))).toEqual([
      { ref: { threadId, filename: "first.png" }, actor: user },
      { ref: { threadId, filename: "second.png" }, actor: user },
    ]);
    const names = chatMediaNames(context);
    const files = names?.files().toReversed() ?? [];
    expect(files.map(({ path }) => path)).toEqual([
      firstUrl,
      secondUrl,
      inlineImage,
    ]);
    expect(new Set(files.map(({ name }) => name)).size).toBe(3);
    const [first, second, inline] = files;
    const message = converted.at(-1);
    expect(message?.role).toBe("user");
    const parts =
      message?.role === "user" && Array.isArray(message.content)
        ? message.content
        : [];
    expect(parts.map(({ type }) => type)).toEqual([
      "text",
      "text",
      "image",
      "text",
      "image",
      "text",
      "image",
    ]);
    for (const [index, { name }] of files.entries()) {
      const label = parts[2 * index + 1];
      const image = parts[2 * index + 2];
      expect(label?.type === "text" && label.text).toContain(
        `[Attachment ${index + 1} of 3, image: ${name}`,
      );
      expect(image?.type === "image" && image.image).toBe(inlineImage);
    }
    expect(names?.handoffText(`${first?.name} ${second?.name}`)).toBe(
      `${firstUrl} ${secondUrl}`,
    );
    const handoff = names?.inlineHandoff(inline?.name ?? "");
    expect(handoff?.map(({ name, type }) => ({ name, type }))).toEqual([
      { name: inline?.name, type: "image/png" },
    ]);
    expect(await handoff?.[0]?.bytes()).toEqual(
      new Uint8Array(Buffer.from(png, "base64")),
    );
    const serialized = JSON.stringify(converted);
    expect(serialized).not.toContain(firstUrl);
    expect(serialized).not.toContain(secondUrl);
    expect(serialized).not.toContain("storage.invalid");
    expect(serialized).not.toContain("credential=fixture");
  } finally {
    lookup.mockRestore();
  }
});

function imageAttachment(
  filename: string,
  data: string,
): {
  id: string;
  filename: string;
  url: string;
  mimeType: string;
  size: number;
  data: string;
} {
  return {
    id: filename,
    filename,
    url: "",
    mimeType: "image/png",
    size: 8,
    data,
  };
}

const clip = (
  n: number,
): NonNullable<
  NonNullable<ChatMessage["metadata"]>["attachments"]
>[number] => ({
  ...video,
  id: `att-video-${n}`,
  url: "",
  filename: `clip-${n}.mp4`,
  data: Buffer.from(`not-a-real-video-${n}`).toString("base64"),
});

const media = (
  kind: "image" | "video",
  n: number,
): NonNullable<
  NonNullable<ChatMessage["metadata"]>["attachments"]
>[number] => ({
  ...video,
  id: `att-${kind}-${n}`,
  url: "",
  mimeType: kind === "image" ? "image/png" : "video/mp4",
  filename: `${kind}-${n}`,
  data: Buffer.from(`${kind}-${n}`).toString("base64"),
});

const imagesInRange = (from: number, to: number): ReturnType<typeof media>[] =>
  Array.from({ length: to - from + 1 }, (...[, i]) => media("image", from + i));

const toolImageMsg = (id: number): ModelMessage => ({
  role: "tool",
  content: [
    {
      type: "tool-result",
      toolCallId: `call-${id}`,
      toolName: "view_image",
      output: {
        type: "content",
        value: [
          { type: "text", text: `frame ${id}` },
          {
            type: "image-data",
            data: "iVBORw0KGgo=",
            mediaType: "image/png",
          },
        ],
      },
    },
  ],
});

describe("Venice takes at most 3 videos per request (documented limit)", () => {
  const veniceVideoModel = chatModelOptionsPool.find(
    (option) =>
      option.apiProvider === ApiProvider.VENICE_AI &&
      option.inputs.includes("video"),
  );

  it("bridges every video before the 3 newest", () => {
    expect(veniceVideoModel).toBeDefined();
    if (!veniceVideoModel) {
      return;
    }
    expect([
      ...attachmentsOverNativeCap(
        [userMessage([clip(1), clip(2)], []), userMessage([clip(3), clip(4)], [])],
        veniceVideoModel,
      ),
    ]).toEqual(["att-video-1"]);
    expect(
      attachmentsOverNativeCap(
        [userMessage([clip(1), clip(2), clip(3)], [])],
        veniceVideoModel,
      ).size,
    ).toBe(0);
  });
});

describe("NanoGPT takes at most 2 videos per request (prod 2026-12-14)", () => {
  const nanoVideoModel = chatModelOptionsPool.find(
    (option) =>
      option.apiProvider === ApiProvider.NANO_GPT &&
      option.inputs.includes("video"),
  );

  it("bridges every video before the 2 newest", () => {
    expect(nanoVideoModel).toBeDefined();
    if (!nanoVideoModel) {
      return;
    }
    const over = attachmentsOverNativeCap(
      [userMessage([clip(1)], []), userMessage([clip(2), clip(3)], [])],
      nanoVideoModel,
    );
    expect([...over]).toEqual(["att-video-1"]);
    expect(
      attachmentsOverNativeCap(
        [userMessage([clip(1), clip(2)], [])],
        nanoVideoModel,
      ).size,
    ).toBe(0);
  });

  it("sends the oldest of 3 videos as its cached description, the 2 newest natively", async () => {
    if (!nanoVideoModel) {
      return;
    }
    const result = await toAiSdkMessages(
      [
        userMessage(
          [clip(1), clip(2), clip(3)],
          [variant("a red ball bouncing", "att-video-1")],
        ),
      ],
      createEndpointLogger(false, defaultLocale),
      "UTC",
      DefaultFolderId.PRIVATE,
      nanoVideoModel,
      false,
      rootlessToolExecutionContext(),
    );
    const serialized = JSON.stringify(result);
    expect(serialized).toContain("a red ball bouncing");
    expect(serialized.match(/"type":"file"/g)?.length).toBe(2);
  });

  it("marks an over-cap part so gap-fill bridges it", () => {
    expect(
      isOverNativeCapPart({
        providerOptions: attachmentPartOptions("a", true),
      }),
    ).toBe(true);
    expect(
      isOverNativeCapPart({ providerOptions: attachmentPartOptions("a") }),
    ).toBe(false);
  });
});

describe("NanoGPT Gemini 4 Argon takes at most 10 images next to a video (probe 2026-12-14)", () => {
  const argon = chatModelOptionsPool.find(
    (option) =>
      option.apiProvider === ApiProvider.NANO_GPT &&
      option.providerModel === "google/gemini-4-argon",
  );

  it("bridges the oldest images beyond 10 while a video is native", () => {
    expect(argon).toBeDefined();
    if (!argon) {
      return;
    }
    const over = attachmentsOverNativeCap(
      [
        userMessage([...imagesInRange(1, 5), media("video", 1)], []),
        userMessage(imagesInRange(6, 13), []),
      ],
      argon,
    );
    expect([...over]).toEqual(["att-image-1", "att-image-2", "att-image-3"]);
  });

  it("keeps every image native without a video", () => {
    if (!argon) {
      return;
    }
    expect(
      attachmentsOverNativeCap([userMessage(imagesInRange(1, 39), [])], argon)
        .size,
    ).toBe(0);
  });

  it("leaves other NanoGPT video routes uncapped for images", () => {
    const other = chatModelOptionsPool.find(
      (option) =>
        option.apiProvider === ApiProvider.NANO_GPT &&
        option.inputs.includes("video") &&
        option.providerModel !== "google/gemini-4-argon",
    );
    if (!other) {
      return;
    }
    expect(
      attachmentsOverNativeCap(
        [userMessage([...imagesInRange(1, 20), media("video", 1)], [])],
        other,
      ).size,
    ).toBe(0);
  });
});

it.each([ApiProvider.NANO_GPT, ApiProvider.AIMLAPI])(
  "bridges older Gemini 4 Neon images before preparing a request on %s",
  (provider) => {
    const model = chatModelOptionsPool.find(
      (option) =>
        option.apiProvider === provider &&
        option.providerModel === "google/gemini-4-neon",
    );
    expect(model).toBeDefined();
    const images = Array.from({ length: 48 }, (...[, index]) => ({
      id: `image-${index}`,
      url: `https://example.test/image-${index}.png`,
      filename: `image-${index}.png`,
      mimeType: "image/png",
      size: 420_000,
    }));
    const history = [
      userMessage(images.slice(0, 30), []),
      userMessage(images.slice(30), []),
    ];
    const over = attachmentsOverNativeCap(history, model);
    expect([...over]).toEqual(images.slice(0, 20).map(({ id }) => id));
    expect(
      attachmentsOverNativeCap([userMessage(images.slice(30), [])], model).size,
    ).toBe(0);
  },
);

it.each([
  [ApiProvider.VENICE_AI, "qwen-3-6-plus"],
  [ApiProvider.VENICE_AI, "obliteratus-kimi-k3-1-pro"],
  [ApiProvider.NANO_GPT, "obliteratus/kimi-k3.1-pro-obliterated"],
])(
  "keeps the newest 10 images native across a %s %s request",
  async (provider, providerModel) => {
    const model = chatModelOptionsPool.find(
      (option) =>
        option.apiProvider === provider &&
        option.providerModel === providerModel,
    );
    expect(model).toBeDefined();
    if (!model) {
      return;
    }
    const images = Array.from({ length: 29 }, (...[, index]) =>
      imageAttachment(`image-${index + 1}.png`, "iVBORw0KGgo="),
    );
    const older = images.slice(0, 19);
    const newest = images.slice(19);
    const messages = [
      userMessage(
        older,
        older.map((image) =>
          variant(`Description of ${image.filename}`, image.id),
        ),
      ),
      userMessage(newest, []),
    ];
    expect([...attachmentsOverNativeCap(messages, model)]).toEqual(
      older.map((image) => image.id),
    );

    const result = await toAiSdkMessages(
      messages,
      createEndpointLogger(false, defaultLocale),
      "UTC",
      DefaultFolderId.PRIVATE,
      model,
      false,
      rootlessToolExecutionContext(),
    );
    const serialized = JSON.stringify(result);
    expect(serialized.match(/"type":"image"/g)?.length).toBe(10);
    expect(serialized).toContain("Description of image-1.png");
    expect(serialized).toContain("Description of image-19.png");
  },
);

describe("a route that announces its image cap in a rejection (prod 2026-12-18)", () => {
  const capped = new Set([
    `${ApiProvider.VENICE_AI}:qwen-3-6-plus`,
    `${ApiProvider.VENICE_AI}:obliteratus-kimi-k3-1-pro`,
    `${ApiProvider.NANO_GPT}:obliteratus/kimi-k3.1-pro-obliterated`,
    `${ApiProvider.NANO_GPT}:google/gemini-4-argon`,
    `${ApiProvider.NANO_GPT}:google/gemini-4-neon`,
    `${ApiProvider.AIMLAPI}:google/gemini-4-neon`,
  ]);
  const model = chatModelOptionsPool.find(
    (option) =>
      option.apiProvider === ApiProvider.OPENROUTER &&
      option.inputs.includes("image") &&
      !capped.has(`${option.apiProvider}:${option.providerModel}`),
  );
  const images = Array.from({ length: 15 }, (...[, index]) =>
    imageAttachment(`image-${index + 1}.png`, "iVBORw0KGgo="),
  );

  it("keeps the newest images within the announced cap on the next request", () => {
    expect(model).toBeDefined();
    if (!model) {
      return;
    }
    expect(
      attachmentsOverNativeCap([userMessage(images, [])], model).size,
    ).toBe(0);
    expect(
      rememberAnnouncedImageCap(
        model,
        "This request includes 15 image inputs. A maximum of 10 image inputs is allowed per request. Reduce the number of images and try again. HTTP 400",
      ),
    ).toBe(10);
    expect([
      ...attachmentsOverNativeCap([userMessage(images, [])], model),
    ]).toEqual(images.slice(0, 5).map(({ id }) => id));
  });

  it("ignores a rejection that names no number", () => {
    expect(model).toBeDefined();
    if (!model) {
      return;
    }
    expect(
      rememberAnnouncedImageCap(model, "image_input_limit_exceeded"),
    ).toBeNull();
  });
});

describe("over-cap images are bridged by gap-fill (prod 2026-12-19 cxvuMESMEw7e-1xM)", () => {
  const kimiNano = chatModelOptionsPool.find(
    (option) =>
      option.apiProvider === ApiProvider.NANO_GPT &&
      option.providerModel === "obliteratus/kimi-k3.1-pro-obliterated",
  );
  const images = Array.from({ length: 15 }, (...[, index]) =>
    imageAttachment(`photo-${index + 1}.jpg`, "iVBORw0KGgo="),
  );

  it("one 15-image message on NanoGPT Kimi Obliteratus sends 10 images natively", async () => {
    expect(kimiNano).toBeDefined();
    if (!kimiNano) {
      return;
    }
    const result = await toAiSdkMessages(
      [userMessage(images, [])],
      createEndpointLogger(false, defaultLocale),
      "UTC",
      DefaultFolderId.PRIVATE,
      kimiNano,
      false,
      rootlessToolExecutionContext(),
    );
    const parts = result.flatMap((message) =>
      message.role === "user" && Array.isArray(message.content)
        ? message.content
        : [],
    );
    const imageParts = parts.filter((part) => part.type === "image");
    expect(imageParts).toHaveLength(15);
    const bridged = imageParts.filter((part) =>
      attachmentPartNeedsBridge(part, kimiNano.inputs),
    );
    // Gap-fill replaces the 5 oldest with descriptions: 10 stay native.
    expect(bridged).toHaveLength(5);
    expect(bridged.map((part) => attachmentIdOfPart(part))).toEqual(
      images.slice(0, 5).map(({ id }) => id),
    );
  });

  it("bridges every image for a text-only model and none within the cap", () => {
    const capped = {
      type: "image",
      providerOptions: attachmentPartOptions("a", true),
    };
    const native = {
      type: "image",
      providerOptions: attachmentPartOptions("b"),
    };
    expect(attachmentPartNeedsBridge(native, ["text"])).toBe(true);
    expect(attachmentPartNeedsBridge(native, ["text", "image"])).toBe(false);
    expect(attachmentPartNeedsBridge(capped, ["text", "image"])).toBe(true);
    expect(
      attachmentPartNeedsBridge(
        {
          type: "file",
          mediaType: "video/mp4",
          providerOptions: attachmentPartOptions("c", true),
        },
        ["text", "video"],
      ),
    ).toBe(true);
    expect(attachmentPartNeedsBridge({ type: "text" }, ["text"])).toBe(false);
  });

  it("caps combined user and tool-result images in ModelMessage[] to the route limit", () => {
    expect(kimiNano).toBeDefined();
    if (!kimiNano) {
      return;
    }
    const messages: ModelMessage[] = [
      {
        role: "user",
        content: [
          { type: "text", text: "compare these" },
          { type: "image", image: "iVBORw0KGgo=", mediaType: "image/png" },
          { type: "image", image: "iVBORw0KGgo=", mediaType: "image/png" },
        ],
      },
      ...Array.from({ length: 10 }, (...[, idx]) => toolImageMsg(idx + 1)),
    ];
    const capped = capModelMessageImages(messages, kimiNano);
    const remainingUserImages =
      capped[0]?.role === "user" && Array.isArray(capped[0].content)
        ? capped[0].content.filter((part) => part.type === "image")
        : [];
    const remainingToolImages = capped
      .slice(1)
      .flatMap((msg) =>
        msg.role === "tool" && Array.isArray(msg.content)
          ? msg.content.flatMap((part) =>
              part.type === "tool-result" && part.output.type === "content"
                ? part.output.value.filter(
                    (entry) => entry.type === "image-data",
                  )
                : [],
            )
          : [],
      );
    // 2 user images + 10 tool images = 12 -> oldest 2 omitted, newest 10 kept.
    expect(remainingUserImages).toHaveLength(0);
    expect(remainingToolImages).toHaveLength(10);
    // Under-cap returns the exact same array reference.
    expect(capModelMessageImages(capped, kimiNano)).toBe(capped);
  });
});

it("finds each description of an incognito message made on its first turn", () => {
  const variants = ["a.png", "b.png"].map((name, index) =>
    variant(`about ${name}`, incognitoAttachmentId(index, name)),
  );
  const read = (index: number, filename: string): string | null =>
    cachedAttachmentDescription(
      variants,
      crypto.randomUUID(),
      2,
      incognitoAttachmentId(index, filename),
    );
  expect(read(0, "a.png")).toBe("about a.png");
  expect(read(1, "b.png")).toBe("about b.png");
  // Another file at the same place is never given a foreign description.
  expect(read(0, "c.png")).toBeNull();
});
