/* eslint-disable i18next/no-literal-string */
import {
  IMAGE_EDIT_MODEL_CHOICE_GUIDANCE,
  IMAGE_GEN_ALIAS,
} from "../../../media/image-generation/constants";
import type { ImageGenModelOption } from "../../../media/image-generation/models";
import { getImagePromptLimit } from "../../../media/image-generation/prompt-limits";
import { MUSIC_GEN_ALIAS } from "../../../media/music-generation/constants";
import {
  type MusicGenModelOption,
  musicModelTakesReference,
} from "../../../media/music-generation/models";
import { getMusicPromptLimit } from "../../../media/music-generation/prompt-limits";
import { VIDEO_GEN_ALIAS } from "../../../media/video-generation/constants";
import {
  type ClipOffer,
  clipSizes,
  longestClip,
  type VideoGenModelOption,
  videoGenModelRequiresImage,
} from "../../../media/video-generation/models";
import { getVideoPromptLimit } from "../../../media/video-generation/prompt-limits";
import { promptLimitInWords } from "../../../models/limits/prompt-limits";
import { getModelPrice } from "../../../models/models";
import { ContentLevel } from "../../../skills/enum";
import type { MediaChoice, MediaWish } from "./media-choices";

/** Credits as the model should repeat them: one decimal is enough. */
function shortCredits(credits: number): string {
  return String(Math.round(credits * 10) / 10);
}

/**
 * The price next to the balance. The system prompt names the price only, so
 * models started a clip for 231 credits from a wallet with 40, were refused
 * and tried again with the next message (T-287).
 */
function priceNote(
  credits: number,
  unit: string,
  balance: number | undefined,
): string {
  const price = ` Costs about ${shortCredits(credits)} credits ${unit}`;
  return balance !== undefined && credits > balance
    ? `${price}: more than the user has.`
    : `${price}.`;
}

/** Rounded down: a balance shown too high would promise a call that is refused. */
export function shownBalance(balance: number): number {
  return Math.floor(balance * 10) / 10;
}

function balanceRule(balance: number): string {
  return `The user had ${String(shownBalance(balance))} credits when this answer started, and every answer costs some too. The result of a paid call names its creditCost and the creditsLeft after it: from then on the newest creditsLeft counts. A paid tool that costs more than they have is refused before it starts: nothing is made and nothing is charged for it. So do not call it, also when they ask again: say the price and their balance, and offer what fits, for example a shorter clip or a cheaper model (the models tool lists prices), or how to get more credits.`;
}

/**
 * What to do when the set model cannot do it. A model the person picked is
 * only left with their OK: the call waits on the approval card, which shows
 * the model and its price (picked-media-model.ts). So the AI does not ask in
 * words too. Where nobody can answer, that call is refused.
 */
function otherModelRule(
  picked: string | undefined,
  someoneToAsk: boolean,
): string {
  return !picked
    ? "ask the user whether another model may do it and send its id as model once they agree"
    : someoneToAsk
      ? "say in one sentence what this model cannot do, then call with the id of a model that can: the user picked this one, so the call waits until they approve the other model and its price"
      : "use no other model: the user picked this one and nobody can approve a change here. Stop, and say in your answer what it cannot do and which model could, with its price";
}

function imageLine(model: ImageGenModelOption, someoneToAsk: boolean): string {
  const created = getImagePromptLimit(model.id, false);
  if (!model.inputs.includes("image")) {
    const edit = someoneToAsk
      ? IMAGE_EDIT_MODEL_CHOICE_GUIDANCE
      : "If asked for an edit, explain that this model cannot use an existing picture.";
    return `- ${IMAGE_GEN_ALIAS}: ${model.name} (${model.id}) makes new pictures from text and cannot use an existing one. Do not send inputMediaUrl with it. ${edit} Prompt of at most ${promptLimitInWords(created)}.`;
  }
  const edited = getImagePromptLimit(model.id, true);
  return `- ${IMAGE_GEN_ALIAS}: ${model.name} (${model.id}) makes new pictures from text and changes one existing picture sent as inputMediaUrl. Prompt of at most ${promptLimitInWords(created)}${edited === created ? "" : `, ${String(edited)} with a picture`}.`;
}

function offerPrice({ credits, resolution }: ClipOffer): string {
  return `${shortCredits(credits)} credits${resolution ? ` at ${resolution}` : ""}`;
}

/** Sound, length and price of a model's clips, as one sentence each. */
function clipFacts(model: VideoGenModelOption): string {
  const sizes = clipSizes(model);
  return `Clips ${model.generateAudio === true ? "with sound" : "without sound"}, up to ${String(longestClip(model))} seconds. ${String(sizes[0]?.seconds ?? model.defaultDurationSeconds)} seconds cost ${sizes.map(offerPrice).join(", ")}; other lengths in proportion.${model.defaultResolution ? ` Without a resolution it makes ${model.defaultResolution}.` : ""}`;
}

const WISH_WORDS: Record<MediaWish, string> = {
  cheaper: "cheaper",
  cheaperWithPicture: "cheaper, only with a picture to animate",
  better: "better",
  fromText: "a video without a picture",
  withSound: "with sound",
  longer: "longer",
};

/** One line per other model: what it is for, its id and what it costs. */
function choiceLines<TModel extends { id: string; name: string }>(
  choices: readonly MediaChoice<TModel>[],
  facts: (model: TModel) => string,
): string[] {
  return choices.map(
    ({ model, wishes }) =>
      `  - Other choice (${wishes.map((wish) => WISH_WORDS[wish]).join(", ")}): model "${model.id}" (${model.name}). ${facts(model)}`,
  );
}

function refusalNote(content: string): string {
  return content === ContentLevel.UNCENSORED
    ? ""
    : " Its provider may refuse explicit content.";
}

function byPerson(picked: string | undefined): string {
  return picked ? " The user picked it in their settings." : "";
}

function videoLine(model: VideoGenModelOption, otherModel: string): string {
  const frames = model.supportedFrameImages ?? [];
  const roles = [
    frames.includes("first_frame") && '"first"',
    frames.includes("last_frame") && '"last"',
  ].filter(Boolean);
  const input = videoGenModelRequiresImage(model.id)
    ? `animates a picture and cannot start from text alone. Call it only with a picture from "Files in this chat" or a link the user wrote, in frameReferences with role "first". If there is none, do not call it: ask the user for a picture. For a video from text alone, ${otherModel}`
    : model.inputs.includes("image")
      ? `works from text alone and also takes pictures in frameReferences${roles.length > 0 ? ` (role ${roles.join(" or ")})` : ""}`
      : `works from text alone and cannot use a picture. Do not send frameReferences with it. To animate a picture, ${otherModel}`;
  return `- ${VIDEO_GEN_ALIAS}: ${model.name} (${model.id}) ${input}. ${clipFacts(model)} Prompt of at most ${promptLimitInWords(getVideoPromptLimit(model.id))}.`;
}

function musicLine(model: MusicGenModelOption, otherModel: string): string {
  return `- ${MUSIC_GEN_ALIAS}: ${model.name} (${model.id}) ${
    musicModelTakesReference(model)
      ? "works from text and can take one recording in inputMediaUrl"
      : `works from text alone and cannot use a recording. Do not send inputMediaUrl with it. To build on a recording, ${otherModel}`
  }. Prompt of at most ${promptLimitInWords(getMusicPromptLimit(model.id))}.`;
}

/**
 * Credits are only spent on a choice the person saw (Max 2027-01-01: "the ai
 * first always proposes a suggested model selection before ever wasting users
 * credits"). The chat itself is the memory of what they agreed to.
 */
function proposalRule(someoneToAsk: boolean): string {
  return someoneToAsk
    ? [
        "[One yes per kind before you spend credits on pictures, videos or music]",
        "Look at this chat first. Did they already agree to this kind here, or did they get one made? Then make the next one in this answer without asking: a new subject or scene is no reason to ask again. Ask again only for another model or a price more than half higher.",
        "Did they name the model themselves or tell you to just do it without asking? Then make it in this answer.",
        "Otherwise it is the first of its kind: do not call its tool. End your answer with a short proposal in the person's language, two to four sentences, that one word can answer: the model you suggest and why in a few words, for video and music the length, for video also the size, the price in credits, and one or two of the other choices listed above. Suggest the model set now unless it cannot do the wish, above all one the user picked in their settings. This is no list of all models.",
        "After their yes, call with exactly what you proposed: model, resolution and duration.",
      ].join(" ")
    : "Nobody can answer in this run: propose nothing and do not wait, call with the model set now.";
}

/**
 * What the media models set for this turn take. The system prompt says it too,
 * tens of thousands of characters before the call, and next to a list of files
 * models still sent a picture to a text-only model (prod PrQTqw83, 5 calls on
 * 2026-12-27). It stands behind the history with the files because the user can
 * change a model in the middle of a chat: the cached prompt stays the same, and
 * an earlier call that worked says nothing about the model set now.
 */
export function mediaModelsNote(params: {
  image: ImageGenModelOption | undefined;
  video: VideoGenModelOption | undefined;
  music: MusicGenModelOption | undefined;
  /** Other models to offer beside the set ones. */
  choices?: {
    image?: readonly MediaChoice<ImageGenModelOption>[];
    video?: readonly MediaChoice<VideoGenModelOption>[];
    music?: readonly MediaChoice<MusicGenModelOption>[];
  };
  /** The models the person picked; a slot without one runs on a default. */
  picked: { image?: string; video?: string; music?: string };
  /** Credits in the wallet that pays, undefined when nothing is charged. */
  balance?: number;
  /** Whether a person can answer in this run. */
  someoneToAsk: boolean;
  mayCall: (toolName: string) => boolean;
}): string {
  const { image, video, music, picked, balance, mayCall, someoneToAsk } =
    params;
  const rule = (model: string | undefined): string =>
    otherModelRule(model, someoneToAsk);
  const lines = [
    ...(image && mayCall(IMAGE_GEN_ALIAS)
      ? [
          imageLine(image, someoneToAsk) +
            byPerson(picked.image) +
            priceNote(getModelPrice(image), "per picture", balance),
          ...choiceLines(
            params.choices?.image ?? [],
            (model) =>
              `${shortCredits(getModelPrice(model))} credits per picture.${refusalNote(model.content)}`,
          ),
        ]
      : []),
    ...(video && mayCall(VIDEO_GEN_ALIAS)
      ? [
          videoLine(video, rule(picked.video)) +
            byPerson(picked.video) +
            (balance !== undefined && getModelPrice(video) > balance
              ? ` ${shortCredits(getModelPrice(video))} credits for the usual clip is more than the user has.`
              : ""),
          ...choiceLines(
            params.choices?.video ?? [],
            (model) => `${clipFacts(model)}${refusalNote(model.content)}`,
          ),
        ]
      : []),
    ...(music && mayCall(MUSIC_GEN_ALIAS)
      ? [
          musicLine(music, rule(picked.music)) +
            byPerson(picked.music) +
            priceNote(getModelPrice(music), "per clip", balance),
          ...choiceLines(
            params.choices?.music ?? [],
            (model) =>
              `${shortCredits(getModelPrice(model))} credits per clip.${refusalNote(model.content)}`,
          ),
        ]
      : []),
  ];
  return lines.length === 0
    ? ""
    : [
        "[Media models set now. A call without a model id runs on them, whatever earlier calls in this chat used.]",
        ...lines,
        proposalRule(someoneToAsk),
        ...(balance === undefined ? [] : [balanceRule(balance)]),
      ].join("\n");
}
