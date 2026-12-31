import {
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { useCallback, useEffect, useState } from "react";

import { useProviderAvailability } from "../../../../availability/env-availability-store";
import { useChatBootContext } from "../../../../chat/hooks/context";
import { parseSkillId } from "../../../../chat/slugify";
import { DEFAULT_STT_MODEL_SELECTION } from "../../../../media/speech-to-text/constants";
import { getBestSttModel } from "../../../../media/speech-to-text/models";
import { calculateSttCreditCost } from "../../../../models/models";
import { useSkill } from "../../../../skills/[id]/hooks";
import { NO_SKILL_ID } from "../../../../skills/constants";
import favoriteDefinition from "../../../../skills/favorites/[id]/definition";
import type { FavoriteConfig } from "../../../../skills/favorites/db";
import { pickSkillVariant } from "../../../../skills/variants/pick-variant";
import { DEFAULT_AUDIO_VISION_MODEL_SELECTION } from "../../../constants";
import { getBestAudioVisionModel } from "../../../vision-models";
import { AudioAttachmentMode } from "../../audio-attachment-mode";
import {
  getFileAudioMode,
  readAudioAttachmentPreference,
  saveAudioAttachmentPreference,
  setFileAudioMode,
} from "../../hooks/audio-attachment-preferences";
import { useChatInputStore } from "../../hooks/input-store";
import { estimateAudioDescriptionCredits } from "./pricing";

export interface AudioAttachments {
  /** The model hears audio, or another one can hear or write it down for it. */
  canAccept: boolean;
  /** Set while the message holds audio the chosen model cannot hear itself. */
  choice: {
    /** Credits for one minute; undefined when no model can do it. */
    prices: Record<AudioAttachmentMode, number | undefined>;
    modeOf: (file: File) => AudioAttachmentMode;
    choose: (file: File, mode: AudioAttachmentMode) => void;
  } | null;
  /** Ties what the composer showed to each file before it is sent. */
  settleModes: (files: readonly File[]) => void;
}

/** How the audio in the composer reaches a model that cannot hear. */
export function useAudioAttachments({
  hearsAudio,
  files,
  selectedSkill,
  activeFavoriteId,
  guestFavorite,
}: {
  /** Null while no model is chosen. */
  hearsAudio: boolean | null;
  files: readonly File[];
  selectedSkill: string;
  activeFavoriteId: string | null;
  guestFavorite: FavoriteConfig | null;
}): AudioAttachments {
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const availability = useProviderAvailability();
  const { initialSettingsData, initialSkillData } = useChatBootContext();
  const setAttachments = useChatInputStore((s) => s.setAttachments);

  const [preference, setPreference] = useState<AudioAttachmentMode>();
  useEffect(() => {
    let active = true;
    void readAudioAttachmentPreference(logger).then((mode) => {
      if (active) {
        setPreference((current) => current ?? mode);
      }
      return undefined;
    });
    return (): void => {
      active = false;
    };
  }, [logger]);

  const offersChoice =
    hearsAudio === false &&
    files.some((file) => file.type.startsWith("audio/"));

  // The same order as the server: favorite, then skill, then default.
  const savedFavorite = useApiQuery({
    endpoint: favoriteDefinition.GET,
    urlPathParams: { id: activeFavoriteId ?? "" },
    logger,
    user,
    options: { enabled: offersChoice && !!activeFavoriteId && !user.isPublic },
  }).data;
  const skillId =
    offersChoice && selectedSkill !== NO_SKILL_ID ? selectedSkill : undefined;
  const skill = useSkill(
    skillId,
    user,
    logger,
    skillId && skillId === initialSettingsData?.selectedSkill
      ? initialSkillData
      : null,
  ).read?.data;
  const favorite = guestFavorite ?? savedFavorite;
  const variant = pickSkillVariant(
    skill?.variants,
    guestFavorite?.variantId ?? parseSkillId(selectedSkill).variantId,
  );
  const wordsModel = getBestSttModel(
    favorite?.sttModelSelection ??
      variant?.sttModelSelection ??
      DEFAULT_STT_MODEL_SELECTION,
    user,
    availability,
  );
  const listeningSelection =
    favorite?.audioVisionModelSelection ?? variant?.audioVisionModelSelection;
  const listeningModel =
    (listeningSelection &&
      getBestAudioVisionModel(listeningSelection, user, availability)) ??
    getBestAudioVisionModel(
      DEFAULT_AUDIO_VISION_MODEL_SELECTION,
      user,
      availability,
    );

  const modeOf = useCallback(
    (file: File): AudioAttachmentMode =>
      getFileAudioMode(file) ?? preference ?? AudioAttachmentMode.EVERYTHING,
    [preference],
  );
  const settleModes = useCallback(
    (settled: readonly File[]): void => {
      if (!offersChoice) {
        return;
      }
      for (const file of settled) {
        setFileAudioMode(file, modeOf(file));
      }
    },
    [modeOf, offersChoice],
  );

  return {
    canAccept: hearsAudio === true || !!listeningModel || !!wordsModel,
    choice: offersChoice
      ? {
          prices: {
            [AudioAttachmentMode.WORDS]: wordsModel
              ? calculateSttCreditCost(wordsModel, 60)
              : undefined,
            [AudioAttachmentMode.EVERYTHING]: listeningModel
              ? estimateAudioDescriptionCredits(listeningModel)
              : undefined,
          },
          modeOf,
          choose: (file, mode): void => {
            // The other files keep what they showed: the new choice is only
            // the start for files added later.
            settleModes(files);
            setFileAudioMode(file, mode);
            setPreference(mode);
            void saveAudioAttachmentPreference(mode, logger);
            setAttachments((current) => [...current]);
          },
        }
      : null,
    settleModes,
  };
}
