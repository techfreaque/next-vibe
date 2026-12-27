/**
 * One place that says how the shared model selector adapts to each kind of
 * model. Chat models compare on intelligence, filter level and price per
 * message; a voice compares on language, gender and price per 1,000
 * characters; an image model on filter level and price per image. The
 * selector, its rows and the skill/favorite editors read this profile instead
 * of branching per screen.
 */

import type { IconKey } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icons";

import { ModelSortField } from "../../skills/enum";
import type { AnyModelOptionWithVision } from "../all-models";
import type { ModelRole, ModelUtilityValue } from "../enum";
import { calculateSttCreditCost } from "../models";
import type { ModelSortState, SortField } from "./model-sort";

/** The model slots of a skill variant or favorite, in editor order. */
export const MODEL_KINDS = [
  "chat",
  "imageVision",
  "videoVision",
  "stt",
  "tts",
  "audioVision",
  "imageGen",
  "musicGen",
  "videoGen",
] as const;

export type ModelKind = (typeof MODEL_KINDS)[number];

export interface ModelKindProfile {
  kind: ModelKind;
  /** Selector role for this slot */
  role: ModelRole;
  icon: IconKey;
  /** Sort fields that mean something for this kind, first is the default */
  sortFields: readonly SortField[];
  /** Filter sliders worth showing */
  filters: {
    intelligence: boolean;
    content: boolean;
    price: boolean;
  };
  /**
   * Offer "Best match" (filter-based) mode. Off where the filters cannot
   * describe what makes one model better than another (voices, transcription).
   * A saved filter-based selection still shows the tab.
   */
  autoMode: boolean;
  /** Show which media a model reads (image, video, audio icons) */
  inputIcons: boolean;
  /** Language and gender chips (voices) */
  voiceFilters: boolean;
}

const CHAT_LIKE_SORTS = [
  ModelSortField.CONTENT,
  ModelSortField.INTELLIGENCE,
  ModelSortField.PRICE,
] as const;

const MEDIA_SORTS = [ModelSortField.CONTENT, ModelSortField.PRICE] as const;

const ALL_FILTERS = { intelligence: true, content: true, price: true };
const CONTENT_ONLY = { intelligence: false, content: true, price: false };
const NO_FILTERS = { intelligence: false, content: false, price: false };

export const MODEL_KIND_PROFILES: Record<ModelKind, ModelKindProfile> = {
  chat: {
    kind: "chat",
    role: "llm",
    icon: "brain",
    sortFields: CHAT_LIKE_SORTS,
    filters: ALL_FILTERS,
    autoMode: true,
    inputIcons: true,
    voiceFilters: false,
  },
  imageVision: {
    kind: "imageVision",
    role: "image-vision",
    icon: "eye",
    sortFields: CHAT_LIKE_SORTS,
    filters: ALL_FILTERS,
    autoMode: true,
    inputIcons: false,
    voiceFilters: false,
  },
  videoVision: {
    kind: "videoVision",
    role: "video-vision",
    icon: "video",
    sortFields: CHAT_LIKE_SORTS,
    filters: ALL_FILTERS,
    autoMode: true,
    inputIcons: false,
    voiceFilters: false,
  },
  audioVision: {
    kind: "audioVision",
    role: "audio-vision",
    icon: "radio",
    sortFields: CHAT_LIKE_SORTS,
    filters: ALL_FILTERS,
    autoMode: true,
    inputIcons: false,
    voiceFilters: false,
  },
  stt: {
    kind: "stt",
    role: "stt",
    icon: "mic",
    sortFields: [ModelSortField.PRICE],
    filters: NO_FILTERS,
    autoMode: false,
    inputIcons: false,
    voiceFilters: false,
  },
  tts: {
    kind: "tts",
    role: "tts",
    icon: "volume-2",
    sortFields: [ModelSortField.PRICE],
    filters: NO_FILTERS,
    autoMode: false,
    inputIcons: false,
    voiceFilters: true,
  },
  imageGen: {
    kind: "imageGen",
    role: "image-gen",
    icon: "image",
    sortFields: MEDIA_SORTS,
    filters: CONTENT_ONLY,
    autoMode: true,
    inputIcons: false,
    voiceFilters: false,
  },
  musicGen: {
    kind: "musicGen",
    role: "audio-gen",
    icon: "music",
    sortFields: [ModelSortField.PRICE],
    filters: NO_FILTERS,
    autoMode: false,
    inputIcons: false,
    voiceFilters: false,
  },
  videoGen: {
    kind: "videoGen",
    role: "video-gen",
    icon: "film",
    sortFields: MEDIA_SORTS,
    filters: CONTENT_ONLY,
    autoMode: true,
    inputIcons: false,
    voiceFilters: false,
  },
};

/** Kind of a selector from the roles it was opened with (no roles = chat). */
export function modelKindFromRoles(
  roles: readonly ModelRole[] | undefined,
): ModelKind {
  const role = roles?.[0];
  for (const kind of MODEL_KINDS) {
    if (MODEL_KIND_PROFILES[kind].role === role) {
      return kind;
    }
  }
  return "chat";
}

/**
 * The sort the list actually uses: fields that mean nothing for this kind
 * (a skill's "filter level, then intelligence" order on a voice list) drop
 * out, the secondary moves up when the primary is dropped.
 */
export function sortForKind(
  sort: ModelSortState,
  profile: ModelKindProfile,
): ModelSortState {
  const allowed = (field: SortField | undefined): boolean =>
    field !== undefined && profile.sortFields.includes(field);
  const primaryOk = allowed(sort.sortBy);
  const secondaryOk = allowed(sort.sortBy2) && sort.sortBy2 !== sort.sortBy;
  if (primaryOk) {
    return {
      sortBy: sort.sortBy,
      sortDirection: sort.sortDirection,
      sortBy2: secondaryOk ? sort.sortBy2 : undefined,
      sortDirection2: secondaryOk ? sort.sortDirection2 : undefined,
    };
  }
  if (secondaryOk) {
    return {
      sortBy: sort.sortBy2,
      sortDirection: sort.sortDirection2,
      sortBy2: undefined,
      sortDirection2: undefined,
    };
  }
  return {
    sortBy: undefined,
    sortDirection: undefined,
    sortBy2: undefined,
    sortDirection2: undefined,
  };
}

/** A fact worth knowing before picking a model, as a translation key + params. */
export type ModelFact =
  | { key: "context"; tokens: number }
  | { key: "weakerAt"; tasks: readonly (typeof ModelUtilityValue)[] }
  | { key: "editsImages" }
  | { key: "needsStartImage" }
  | { key: "startsFromImage" }
  | { key: "withSound" }
  | { key: "upToSeconds"; seconds: number }
  | { key: "songSeconds"; seconds: number }
  | { key: "voiceGender"; gender: "female" | "male" | "neutral" }
  | { key: "voiceLanguage"; language: string };

/** Facts shown under a model's name, adapted to the kind of slot. */
export function modelFactsFor(
  model: AnyModelOptionWithVision,
  kind: ModelKind,
): ModelFact[] {
  const facts: ModelFact[] = [];
  switch (kind) {
    case "chat":
      if (model.contextWindow > 0) {
        facts.push({ key: "context", tokens: model.contextWindow });
      }
      if (model.weaknesses?.length) {
        facts.push({ key: "weakerAt", tasks: model.weaknesses });
      }
      break;
    case "imageGen":
      if (model.inputs.includes("image")) {
        facts.push({ key: "editsImages" });
      }
      break;
    case "videoGen":
      if ("requiresFrameImage" in model && model.requiresFrameImage) {
        facts.push({ key: "needsStartImage" });
      } else if (
        ("supportedFrameImages" in model &&
          (model.supportedFrameImages?.length ?? 0) > 0) ||
        model.inputs.includes("image")
      ) {
        facts.push({ key: "startsFromImage" });
      }
      if ("generateAudio" in model && model.generateAudio) {
        facts.push({ key: "withSound" });
      }
      if ("maxDurationSeconds" in model && model.maxDurationSeconds) {
        facts.push({ key: "upToSeconds", seconds: model.maxDurationSeconds });
      }
      break;
    case "musicGen":
      if (
        model.creditCostPerClip !== undefined &&
        model.defaultDurationSeconds !== undefined
      ) {
        facts.push({
          key: "songSeconds",
          seconds: model.defaultDurationSeconds,
        });
      }
      break;
    case "tts":
      if (model.voiceMeta?.gender) {
        facts.push({ key: "voiceGender", gender: model.voiceMeta.gender });
      }
      if (model.voiceMeta?.language) {
        facts.push({
          key: "voiceLanguage",
          language: model.voiceMeta.language,
        });
      }
      break;
    case "imageVision":
    case "videoVision":
    case "audioVision":
    case "stt":
      break;
  }
  return facts;
}

/** The editors' open-selector keys ("voice" is the TTS slot) to model kinds. */
export const EDITOR_SELECTOR_KIND = {
  chat: "chat",
  voice: "tts",
  imageGen: "imageGen",
  musicGen: "musicGen",
  videoGen: "videoGen",
  stt: "stt",
  imageVision: "imageVision",
  videoVision: "videoVision",
  audioVision: "audioVision",
} as const satisfies Record<string, ModelKind>;

/**
 * Credits for one minute of audio on a transcription route, from the billing
 * formula (per-request floor and rounding included). Null for other models.
 * Variable-price routes bill the provider's reported charge, so callers show
 * this as an estimate ("~"), never hide it behind "Price varies".
 */
export function sttMinuteCredits(
  model: AnyModelOptionWithVision,
): number | null {
  if (
    model.creditCostPerSecond === undefined ||
    model.defaultDurationSeconds !== undefined
  ) {
    return null;
  }
  return calculateSttCreditCost(
    {
      apiProvider: model.apiProvider,
      creditCostPerSecond: model.creditCostPerSecond,
      minimumCreditsPerRequest:
        "minimumCreditsPerRequest" in model
          ? model.minimumCreditsPerRequest
          : undefined,
    },
    60,
  );
}
