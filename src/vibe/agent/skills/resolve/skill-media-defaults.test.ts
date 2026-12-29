import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { users } from "next-vibe/identity/user/db";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { DEFAULT_CHAT_MODEL_SELECTION } from "../../ai-stream/constants";
import { ModalityResolver } from "../../ai-stream/repository/model-choice/modality-resolver";
import { formatSkillId } from "../../chat/slugify";
import { ImageGenModelId } from "../../media/image-generation/models";
import { MusicGenModelId } from "../../media/music-generation/models";
import { SttModelId } from "../../media/speech-to-text/models";
import { TtsModelId } from "../../media/text-to-speech/models";
import { VideoGenModelId } from "../../media/video-generation/models";
import skillEndpoint from "../[id]/definition";
import createSkill from "../create/definition";
import { customSkills, type SkillVariantData } from "../db";
import {
  ModelSelectionType,
  ModelSortDirection,
  ModelSortField,
  SkillCategory,
  SkillOwnershipType,
} from "../enum";
import createFavorite from "../favorites/create/definition";
import { resolveSkillFavoriteContext } from "./resolver";

void mock.module("../../cortex/embeddings/sync-virtual", () => ({
  syncVirtualNodeToEmbedding: async (): Promise<void> => undefined,
}));

const user: JwtPrivatePayloadType = {
  isPublic: false,
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.CUSTOMER],
};
const skill = {
  name: "Test Skill Media Defaults",
  tagline: "A skill with media defaults",
  description: "Save and resolve every media selection.",
  category: SkillCategory.ASSISTANT,
  icon: "bot",
  isPublic: false,
  systemPrompt: null,
} satisfies typeof createSkill.POST.types.RequestOutput;
const defaultVariant = {
  id: "default",
  isDefault: true,
  modelSelection: DEFAULT_CHAT_MODEL_SELECTION,
} satisfies SkillVariantData;
const grok = {
  selectionType: ModelSelectionType.MANUAL,
  manualModelId: VideoGenModelId.GROK_IMAGINE_VIDEO_1_5_LITE,
} satisfies SkillVariantData["videoGenModelSelection"];
const veo = {
  selectionType: ModelSelectionType.MANUAL,
  manualModelId: VideoGenModelId.VEO_3_1,
} satisfies SkillVariantData["videoGenModelSelection"];
const filterVideo = {
  selectionType: ModelSelectionType.FILTERS,
  sortBy: ModelSortField.PRICE,
  sortDirection: ModelSortDirection.ASC,
} satisfies SkillVariantData["videoGenModelSelection"];
const media = {
  imageGenModelSelection: {
    selectionType: ModelSelectionType.MANUAL,
    manualModelId: ImageGenModelId.Z_IMAGE_TURBO,
  },
  musicGenModelSelection: {
    selectionType: ModelSelectionType.MANUAL,
    manualModelId: MusicGenModelId.ELEVENLABS_MUSIC,
  },
  videoGenModelSelection: grok,
  voiceModelSelection: {
    selectionType: ModelSelectionType.MANUAL,
    manualModelId: TtsModelId.GEMINI_PUCK,
  },
  sttModelSelection: {
    selectionType: ModelSelectionType.MANUAL,
    manualModelId: SttModelId.GPT4O_MINI_TRANSCRIBE,
  },
} satisfies Partial<SkillVariantData>;

describe("skill media defaults", () => {
  afterAll(async () => {
    await db.delete(users).where(eq(users.id, user.id));
  });

  beforeAll(async () => {
    await db.insert(users).values({
      id: user.id,
      email: `media-defaults-${user.id}@example.com`,
      password: "disabled-test-login",
      privateName: "Media defaults test",
      publicName: "Media defaults test",
      locale: defaultLocale,
    });
  });

  it("round-trips the editor's five defaults, with variant and favorite overrides", async () => {
    const variant = { ...defaultVariant, ...media };
    const altVariant = {
      id: "alt",
      modelSelection: DEFAULT_CHAT_MODEL_SELECTION,
      videoGenModelSelection: veo,
    };
    const created = await sendTestRequest({
      endpoint: createSkill.POST,
      user,
      toolExecutionContext: undefined,
      data: { ...skill, variants: [variant, altVariant] },
    });
    expect(created).toMatchObject({ success: true });
    if (!created.success) {
      return;
    }
    const skillId = created.data.id;

    const read = await sendTestRequest({
      endpoint: skillEndpoint.GET,
      user,
      toolExecutionContext: undefined,
      urlPathParams: { id: skillId },
    });
    expect(read.success && read.data.variants[0]).toMatchObject(media);

    const variantContext = await resolveSkillFavoriteContext({
      favoriteId: null,
      skillId: formatSkillId(skillId, altVariant.id),
      userId: user.id,
    });
    expect(variantContext.skill).toMatchObject({
      ...media,
      videoGenModelSelection: veo,
    });

    const pointer = await sendTestRequest({
      endpoint: createFavorite.POST,
      user,
      toolExecutionContext: undefined,
      data: { skillId, modelSelection: null, ...media },
    });
    const override = await sendTestRequest({
      endpoint: createFavorite.POST,
      user,
      toolExecutionContext: undefined,
      data: {
        skillId: formatSkillId(skillId, altVariant.id),
        modelSelection: null,
        videoGenModelSelection: grok,
      },
    });
    expect(pointer).toMatchObject({ success: true });
    expect(override).toMatchObject({ success: true });
    if (!pointer.success || !override.success) {
      return;
    }
    const pointerContext = await resolveSkillFavoriteContext({
      favoriteId: pointer.data.id,
      skillId,
      userId: user.id,
    });
    expect(pointerContext.favorite).toMatchObject({
      imageGenModelSelection: null,
      musicGenModelSelection: null,
      videoGenModelSelection: null,
      voiceModelSelection: null,
      sttModelSelection: null,
    });
    expect(ModalityResolver.resolveVideoGenSelection(pointerContext)).toEqual(
      grok,
    );
    expect(
      ModalityResolver.resolveVideoGenSelection(
        await resolveSkillFavoriteContext({
          favoriteId: override.data.id,
          skillId,
          userId: user.id,
        }),
      ),
    ).toEqual(grok);

    const updated = await sendTestRequest({
      endpoint: skillEndpoint.PATCH,
      user,
      toolExecutionContext: undefined,
      urlPathParams: { id: skillId },
      data: {
        ...skill,
        variants: [
          { ...variant, videoGenModelSelection: filterVideo },
          altVariant,
        ],
      },
    });
    expect(updated.success).toBe(true);
    expect(
      ModalityResolver.resolveVideoGenSelection(
        await resolveSkillFavoriteContext({
          favoriteId: pointer.data.id,
          skillId,
          userId: user.id,
        }),
      ),
    ).toEqual(filterVideo);

    const cleared = await sendTestRequest({
      endpoint: skillEndpoint.PATCH,
      user,
      toolExecutionContext: undefined,
      urlPathParams: { id: skillId },
      data: { ...skill, variants: [defaultVariant, altVariant] },
    });
    expect(cleared.success).toBe(true);
    const [row] = await db
      .select()
      .from(customSkills)
      .where(eq(customSkills.slug, skillId));
    expect(row).toMatchObject({
      imageGenModelSelection: null,
      musicGenModelSelection: null,
      videoGenModelId: null,
      voiceModelSelection: null,
      sttModelSelection: null,
    });
  });

  it("ranks the user's own skill before the Studio default and other skills after it (T-38)", async () => {
    const created = await sendTestRequest({
      endpoint: createSkill.POST,
      user,
      toolExecutionContext: undefined,
      data: { ...skill, variants: [{ ...defaultVariant, ...media }] },
    });
    expect(created).toMatchObject({ success: true });
    if (!created.success) {
      return;
    }
    const skillId = created.data.id;
    const contextFor = async (
      userId: string,
    ): Promise<Parameters<typeof ModalityResolver.resolveVideoGenPick>[0]> => ({
      ...(await resolveSkillFavoriteContext({
        favoriteId: null,
        skillId,
        userId,
      })),
      studioImageModel: ImageGenModelId.CHROMA,
      studioVideoModel: VideoGenModelId.VEO_3_1,
    });

    const own = await contextFor(user.id);
    expect(ModalityResolver.resolveVideoGenPick(own)).toEqual({
      selection: grok,
      source: "ownSkill",
    });
    expect(ModalityResolver.resolveImageGenPick(own)).toEqual({
      selection: media.imageGenModelSelection,
      source: "ownSkill",
    });

    // The same skill used by someone else: their Studio default wins.
    const shared = await contextFor(crypto.randomUUID());
    expect(ModalityResolver.resolveVideoGenPick(shared)).toMatchObject({
      selection: veo,
      source: "studio",
    });
    expect(ModalityResolver.resolveImageGenPick(shared)).toMatchObject({
      selection: { manualModelId: ImageGenModelId.CHROMA },
      source: "studio",
    });
    // The Studio saves no music model, so the skill's pick stays.
    expect(ModalityResolver.resolveMusicGenPick(shared)).toEqual({
      selection: media.musicGenModelSelection,
      source: "skill",
    });
  });

  it("reads legacy columns and preserves top-level video filters on create", async () => {
    const slug = `test-skill-legacy-media-${user.id}`;
    const { videoGenModelSelection, ...legacyMedia } = media;
    await db.insert(customSkills).values({
      ...skill,
      ...legacyMedia,
      ownershipType: SkillOwnershipType.USER,
      slug,
      userId: user.id,
      videoGenModelId: videoGenModelSelection.manualModelId,
    });
    expect(
      (
        await resolveSkillFavoriteContext({
          favoriteId: null,
          skillId: slug,
          userId: user.id,
        })
      ).skill,
    ).toMatchObject(media);
    const read = await sendTestRequest({
      endpoint: skillEndpoint.GET,
      user,
      toolExecutionContext: undefined,
      urlPathParams: { id: slug },
    });
    expect(read.success && read.data.variants[0]).toMatchObject(media);

    const created = await sendTestRequest({
      endpoint: createSkill.POST,
      user,
      toolExecutionContext: undefined,
      data: { ...skill, ...media, videoGenModelSelection: filterVideo },
    });
    expect(created).toMatchObject({ success: true });
    if (!created.success) {
      return;
    }
    expect(
      ModalityResolver.resolveVideoGenSelection(
        await resolveSkillFavoriteContext({
          favoriteId: null,
          skillId: created.data.id,
          userId: user.id,
        }),
      ),
    ).toEqual(filterVideo);
  });
});
