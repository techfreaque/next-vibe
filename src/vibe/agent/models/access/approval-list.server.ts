import "server-only";

import { DEFAULT_CHAT_MODEL_SELECTION } from "../../ai-stream/constants";
import { chatModelDefinitions } from "../../ai-stream/models";
import type { AgentEnvAvailability } from "../../availability/env-availability";
import { EMBEDDING_MODEL } from "../../cortex/embeddings/service";
import { DEFAULT_IMAGE_GEN_MODEL_SELECTION } from "../../media/image-generation/constants";
import { imageGenModelDefinitions } from "../../media/image-generation/models";
import { IMAGE_UPSCALER } from "../../media/image-upscale/models";
import { DEFAULT_MUSIC_GEN_MODEL_SELECTION } from "../../media/music-generation/constants";
import { musicGenModelDefinitions } from "../../media/music-generation/models";
import { soundEffectModels } from "../../media/sound-effects/models";
import { DEFAULT_STT_MODEL_SELECTION } from "../../media/speech-to-text/constants";
import { sttModelDefinitions } from "../../media/speech-to-text/models";
import { DEFAULT_TTS_MODEL_SELECTION } from "../../media/text-to-speech/constants";
import {
  getTtsEngineId,
  ttsModelDefinitions,
} from "../../media/text-to-speech/models";
import { VOICE_CLONE_ROUTES } from "../../media/text-to-speech/voices/clone-models";
import { DEFAULT_VIDEO_GEN_MODEL_SELECTION } from "../../media/video-generation/constants";
import { videoGenModelDefinitions } from "../../media/video-generation/models";
import { VIDEO_UPSCALE_ROUTE } from "../../media/video-upscale/pricing";
import { IntelligenceLevelDB } from "../../skills/enum";
import { CHAT_MODEL_PAGE_ALIASES } from "../all-models";
import { ModelUtility } from "../enum";
import {
  ApiProvider,
  apiProviderDisplayNames,
  isApiProviderAvailable,
  type ModelDefinition,
  modelProviders,
} from "../models";
import {
  APPROVAL_KINDS,
  type ApprovalKind,
  DEFAULT_MODEL_KINDS,
  type DefaultModelKind,
} from "./rules";

export interface ApprovalRow {
  /** One decision for all of them: a voice engine, a model under two ids. */
  ids: string[];
  name: string;
  maker: string;
  kind: ApprovalKind;
  apiProviders: ApiProvider[];
  /** Higher comes first: current before replaced, then the more capable. */
  rank: number;
}

type Catalog = Readonly<Record<string, ModelDefinition | undefined>>;

const CATALOGS: Record<DefaultModelKind, Catalog> = {
  chat: chatModelDefinitions,
  image: imageGenModelDefinitions,
  video: videoGenModelDefinitions,
  music: musicGenModelDefinitions,
  voice: ttsModelDefinitions,
  transcription: sttModelDefinitions,
};

/** The voices of one engine run on the same routes: they are one decision. */
function rowKey(kind: ApprovalKind, id: string, def: ModelDefinition): string {
  if (kind === "voice") {
    return getTtsEngineId(def) ?? id;
  }
  return CHAT_MODEL_PAGE_ALIASES.get(id) ?? id;
}

/** A voice engine shows its brand: its voices are called Nova, Bella, Rachel. */
export function rowName(kind: ApprovalKind, def: ModelDefinition): string {
  if (kind !== "voice") {
    return def.name;
  }
  const engine = getTtsEngineId(def)?.split("/").at(-1);
  const brand = modelProviders[def.by]?.name ?? def.by;
  return engine ? `${brand} (${engine})` : brand;
}

const INTELLIGENCE: readonly string[] = IntelligenceLevelDB;

/** Every current model stands above the replaced ones. */
function rankOf(def: ModelDefinition): number {
  return (
    INTELLIGENCE.indexOf(def.intelligence) +
    (def.utilities.includes(ModelUtility.LEGACY) ? 0 : INTELLIGENCE.length)
  );
}

/** All models of all jobs, whether they run here or not. */
export function approvalRows(): ApprovalRow[] {
  const rows = new Map<string, ApprovalRow>();
  const add = (
    key: string,
    kind: ApprovalKind,
    row: {
      id: string;
      name: string;
      maker: string;
      routes: ApiProvider[];
      rank: number;
    },
  ): void => {
    const known = rows.get(`${kind}:${key}`);
    if (known) {
      // The id people see comes first, the other routes follow it.
      if (row.id === key) {
        known.ids.unshift(row.id);
      } else {
        known.ids.push(row.id);
      }
      known.apiProviders = [...new Set([...known.apiProviders, ...row.routes])];
      return;
    }
    rows.set(`${kind}:${key}`, {
      ids: [row.id],
      name: row.name,
      maker: row.maker,
      kind,
      apiProviders: [...new Set(row.routes)],
      rank: row.rank,
    });
  };
  for (const kind of DEFAULT_MODEL_KINDS) {
    for (const [id, def] of Object.entries(CATALOGS[kind])) {
      if (
        def === undefined ||
        def.providers.length === 0 ||
        (def.enabled === false && def.enabledWithoutPrice !== true)
      ) {
        continue;
      }
      const maker = modelProviders[def.by]?.name ?? def.by;
      const own = def.providers.some(
        ({ apiProvider }) => apiProvider === ApiProvider.OWN_SERVER,
      );
      add(rowKey(kind, id, def), kind, {
        id,
        name: rowName(kind, def),
        maker: own ? "" : maker,
        routes: def.providers.map(({ apiProvider }) => apiProvider),
        rank: rankOf(def),
      });
    }
  }
  const single = (
    kind: ApprovalKind,
    model: { id: string; name: string; apiProvider: ApiProvider },
    maker = "",
  ): void =>
    add(model.id, kind, {
      id: model.id,
      name: model.name,
      maker,
      routes: [model.apiProvider],
      rank: 0,
    });
  for (const route of VOICE_CLONE_ROUTES) {
    single("voice", route);
  }
  for (const model of Object.values(soundEffectModels)) {
    single("sound", model, modelProviders[model.by]?.name);
  }
  single("enlarge", IMAGE_UPSCALER, modelProviders[IMAGE_UPSCALER.by]?.name);
  single("enlarge", VIDEO_UPSCALE_ROUTE);
  single("search", {
    id: EMBEDDING_MODEL,
    name: "BGE-M3",
    apiProvider: ApiProvider.OPENROUTER,
  });
  return [...rows.values()];
}

export function runsOnOwnServer({ apiProviders }: ApprovalRow): boolean {
  return apiProviders.includes(ApiProvider.OWN_SERVER);
}

/** Own servers first, then job by job the most capable current models. */
export function inReadingOrder(rows: readonly ApprovalRow[]): ApprovalRow[] {
  return rows.toSorted(
    (a, b) =>
      Number(runsOnOwnServer(b)) - Number(runsOnOwnServer(a)) ||
      APPROVAL_KINDS.indexOf(a.kind) - APPROVAL_KINDS.indexOf(b.kind) ||
      b.rank - a.rank ||
      a.maker.localeCompare(b.maker) ||
      a.name.localeCompare(b.name),
  );
}

/** The providers a model runs on with the keys this installation has. */
export function runningProviders(
  { apiProviders }: ApprovalRow,
  availability: AgentEnvAvailability,
): ApiProvider[] {
  return apiProviders.filter((apiProvider) =>
    isApiProviderAvailable(apiProvider, availability),
  );
}

export function routeLabel(apiProvider: ApiProvider): string {
  return apiProviderDisplayNames[apiProvider];
}

/** What runs now where a person chose nothing. */
export function currentDefaults(): Record<DefaultModelKind, string> {
  return {
    chat: DEFAULT_CHAT_MODEL_SELECTION.manualModelId,
    image: DEFAULT_IMAGE_GEN_MODEL_SELECTION.manualModelId,
    video: DEFAULT_VIDEO_GEN_MODEL_SELECTION.manualModelId,
    music: DEFAULT_MUSIC_GEN_MODEL_SELECTION.manualModelId,
    voice: DEFAULT_TTS_MODEL_SELECTION.manualModelId,
    transcription: DEFAULT_STT_MODEL_SELECTION.manualModelId,
  };
}

/** A default is one voice, not its engine. */
export function defaultCandidate(
  kind: DefaultModelKind,
  id: string,
): ModelDefinition | undefined {
  const catalog = CATALOGS[kind];
  return Object.hasOwn(catalog, id) ? catalog[id] : undefined;
}
