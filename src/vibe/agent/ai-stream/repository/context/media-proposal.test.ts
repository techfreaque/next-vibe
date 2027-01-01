/**
 * Max 2027-01-01: "the ai first always proposes a suggested model selection
 * before ever wasting users credits". One recorded chat per chat model and kind
 * of media: a proposal, "yes" makes exactly that, the next one needs no
 * question. The chat model replays from its recording, in call order; the media
 * generator is a stand-in, so nothing is bought.
 */
import "server-only";

import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  onTestFinished,
  spyOn,
} from "bun:test";

import { eq } from "drizzle-orm";
import { success } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";

import { envAvailability } from "../../../availability/env-availability";
import { agentEnv } from "../../../env";
import { ImageGenerationRepository } from "../../../media/image-generation/repository";
import { MusicGenerationRepository } from "../../../media/music-generation/repository";
import { VideoGenerationRepository } from "../../../media/video-generation/repository";
import { UNCENSORED_CONSENT_VERSION } from "../../../models/uncensored-consent/constants";
import { ModelSelectionType } from "../../../skills/enum";
import { ChatModelId } from "../../models";
import {
  createE2ECreditUser,
  type E2ECreditUser,
} from "../../testing/e2e-credit-user";
import { seedCaseThread } from "../../testing/fixture-seed";
import { runTestStream } from "../../testing/headless-test-runner";

const TEST_TIMEOUT = 120_000;

const CHAT_MODELS = [
  ChatModelId.KIMI_K3,
  ChatModelId.DEEPSEEK_V4_1_FLASH,
  ChatModelId.DEEPSEEK_V4_1_FLASH_1214,
  ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED,
];

/** The recordings answer these words; `model` is what the proposal offers. */
const KINDS = [
  {
    kind: "picture",
    model: "chroma",
    named: "Chroma",
    resolution: undefined,
    turns: [
      "make me a picture of a paper boat on a rainy street",
      "yes",
      "now one with a red balloon instead",
    ],
  },
  {
    kind: "video",
    model: "wan-3-0-uncensored",
    named: "Wan 3.0",
    resolution: "720p",
    turns: [
      "make me a video of a paper boat floating down a rainy street",
      "yes",
      "now one of a red balloon in the wind",
    ],
  },
  {
    kind: "music",
    model: "sonauto-song",
    named: "Sonauto",
    resolution: undefined,
    turns: [
      "make me a short calm piano piece",
      "ja, mach das",
      "now one that sounds happier",
    ],
  },
];

interface Made {
  kind: string;
  model: string | undefined;
  resolution: string | undefined;
}

/**
 * The providers that were set up when the chats were recorded. They decide the
 * route of a chat model and which media models the AI reads about, so the test
 * sets them itself and runs the same with and without real keys.
 */
const RECORDED_PROVIDERS = {
  openRouter: true,
  uncensoredAI: true,
  freedomGPT: true,
  gabAI: true,
  veniceAI: true,
  nanoGPT: true,
  computeCheap: true,
  modelsLab: true,
  aimlApi: true,
  falAi: false,
  replicate: false,
  openAiImages: false,
};
/** Keys of the routes that answer here. The recording does, never the host. */
const ROUTE_KEYS = [
  "OPENROUTER_API_KEY",
  "NANO_GPT_API_KEY",
  "COMPUTE_CHEAP_API_KEY",
] as const;

const made: Made[] = [];
let buyer: E2ECreditUser;
const restores: Array<() => void> = [];

beforeAll(async () => {
  const providersBefore = { ...envAvailability };
  Object.assign(envAvailability, RECORDED_PROVIDERS);
  const keysBefore = ROUTE_KEYS.map((name) => [name, agentEnv[name]] as const);
  for (const name of ROUTE_KEYS) {
    agentEnv[name] = "never-called";
  }
  restores.push(() => {
    Object.assign(envAvailability, providersBefore);
    for (const [name, key] of keysBefore) {
      agentEnv[name] = key;
    }
  });
  buyer = await createE2ECreditUser("media-proposal", 100_000);
  await db
    .update(users)
    .set({
      uncensoredConsentAt: new Date(),
      uncensoredConsentVersion: UNCENSORED_CONSENT_VERSION,
    })
    .where(eq(users.id, buyer.user.id));

  const picture = spyOn(ImageGenerationRepository, "submit").mockImplementation(
    (data) => {
      made.push({ kind: "picture", model: data.model, resolution: undefined });
      // Loopback: the app refuses to fetch it. A public address would be
      // fetched as often as the history is built, each time one call number.
      return Promise.resolve(
        success({
          imageUrl: "http://localhost/picture.png",
          creditCost: 1.8,
        }),
      );
    },
  );
  const video = spyOn(VideoGenerationRepository, "submit").mockImplementation(
    (data) => {
      made.push({
        kind: "video",
        model: data.model,
        resolution: data.resolution,
      });
      return Promise.resolve(
        success({
          videoUrl: "https://example.com/clip.mp4",
          creditCost: 115,
          durationSeconds: 5,
        }),
      );
    },
  );
  const music = spyOn(MusicGenerationRepository, "submit").mockImplementation(
    (data) => {
      made.push({ kind: "music", model: data.model, resolution: undefined });
      return Promise.resolve(
        success({
          audioUrl: "https://example.com/song.mp3",
          creditCost: 8.8,
          durationSeconds: 30,
        }),
      );
    },
  );
  restores.push(
    () => picture.mockRestore(),
    () => video.mockRestore(),
    () => music.mockRestore(),
  );
}, TEST_TIMEOUT);

afterAll(async () => {
  for (const restore of restores) {
    restore();
  }
  await buyer.remove();
}, TEST_TIMEOUT);

/** No compute.cheap until the case ends, as on an instance without its key. */
function useSecondProvider(): void {
  const before = envAvailability.computeCheap;
  envAvailability.computeCheap = false;
  onTestFinished(() => {
    envAvailability.computeCheap = before;
  });
}

describe.each(CHAT_MODELS)("%s", (chatModel) => {
  it.each(KINDS)(
    "proposes a $kind, makes it on yes and the next one unasked",
    async ({ kind, model, named, resolution, turns }) => {
      // These two were recorded through the uncensored model's second provider.
      if (
        chatModel === ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED &&
        kind !== "picture"
      ) {
        useSecondProvider();
      }
      const { threadId, toolExecutionContext } = await seedCaseThread(
        `media-propose-${chatModel.replaceAll(".", "-")}-${kind}`,
      );
      const seen = new Set<string>();
      const answer = async (
        prompt: string,
      ): Promise<{ text: string; made: Made[] }> => {
        const before = made.length;
        const { messages, result } = await runTestStream({
          prompt,
          user: buyer.user,
          threadId,
          toolExecutionContext,
          skill: "thea",
          favoriteConfig: {
            id: crypto.randomUUID(),
            skillId: "thea",
            variantId: null,
            modelSelection: {
              selectionType: ModelSelectionType.MANUAL,
              manualModelId: chatModel,
            },
            voiceModelSelection: null,
            sttModelSelection: null,
            imageVisionModelSelection: null,
            videoVisionModelSelection: null,
            audioVisionModelSelection: null,
            imageGenModelSelection: null,
            musicGenModelSelection: null,
            videoGenModelSelection: null,
            availableTools: [
              "generate_video",
              "generate_image",
              "generate_music",
              "models",
              "tool-help",
              "execute-tool",
            ].map((toolId) => ({ toolId, requiresConfirmation: false })),
            pinnedTools: null,
            deniedTools: null,
            compactTrigger: null,
            memoryLimit: null,
            promptAppend: null,
          },
        });
        expect(result.success ? undefined : result.message).toBeUndefined();
        const fresh = messages.filter((message) => !seen.has(message.id));
        for (const message of messages) {
          seen.add(message.id);
        }
        expect(
          fresh.flatMap((message) => message.toolCall?.error ?? []),
        ).toEqual([]);
        return {
          text: fresh
            .filter((message) => message.role === "assistant")
            .map((message) => message.content ?? "")
            .join("\n"),
          made: made.slice(before),
        };
      };
      const [first = "", yes = "", next = ""] = turns;

      const proposal = await answer(first);
      expect(proposal.made).toEqual([]);
      expect(proposal.text).toContain(named);
      expect(proposal.text).toMatch(/credit/i);

      expect((await answer(yes)).made).toEqual([{ kind, model, resolution }]);
      expect((await answer(next)).made).toEqual([{ kind, model, resolution }]);
    },
    TEST_TIMEOUT,
  );
});
