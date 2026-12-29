"use client";

import imageDefinitions from "next-vibe/agent/media/image-generation/definition";
import { ImageGenModelId } from "next-vibe/agent/media/image-generation/models";
import upscaleDefinitions from "next-vibe/agent/media/image-upscale/definition";
import { isUpscaleFactor } from "next-vibe/agent/media/image-upscale/models";
import {
  CREATE_MODEL_PARAM,
  CREATE_SETTINGS_PARAM,
  IMAGE_MODE_PARAM,
  parseImageMode,
  parseSettingsParam,
} from "next-vibe/agent/media/media-studio/create-kinds";
import {
  fitImageDefaults,
  fitVideoDefaults,
  imageRouteSupport,
  videoRouteSupport,
} from "next-vibe/agent/media/media-studio/defaults/apply";
import { scopedTranslation } from "next-vibe/agent/media/media-studio/i18n";
import {
  refreshStudioHistory,
  StudioHistory,
} from "next-vibe/agent/media/media-studio/studio-history";
import { confirmStudioRunStarted } from "next-vibe/agent/media/media-studio/studio-lost-response";
import {
  findStudioModel,
  type StudioModel,
} from "next-vibe/agent/media/media-studio/studio-types";
import musicDefinitions from "next-vibe/agent/media/music-generation/definition";
import { MusicDuration } from "next-vibe/agent/media/music-generation/enum";
import {
  getMusicGenModelById,
  MusicGenModelId,
} from "next-vibe/agent/media/music-generation/models";
import {
  sttLanguageSchema,
  ttsLanguageSchema,
} from "next-vibe/agent/media/shared/speech-language";
import soundDefinitions from "next-vibe/agent/media/sound-effects/definition";
import {
  DEFAULT_SOUND_EFFECT_MODEL,
  getSoundEffectModel,
  SoundEffectModelId,
} from "next-vibe/agent/media/sound-effects/models";
import sttDefinitions from "next-vibe/agent/media/speech-to-text/definition";
import { SttModelId } from "next-vibe/agent/media/speech-to-text/models";
import ttsDefinitions from "next-vibe/agent/media/text-to-speech/definition";
import { TtsModelId } from "next-vibe/agent/media/text-to-speech/models";
import videoDefinitions from "next-vibe/agent/media/video-generation/definition";
import {
  cheapestVideoResolution,
  getVideoGenModelById,
  videoFrameNeeds,
  videoGenModelCapabilities,
  VideoGenModelId,
} from "next-vibe/agent/media/video-generation/models";
import { resolveRequestedModel } from "next-vibe/agent/models/selection/requested-model";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { P } from "next-vibe/ui/components/typography";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import {
  usePathname,
  useRouter,
  useSearchParams,
} from "next-vibe/ui/hooks/use-navigation";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import { type JSX, useEffect, useId, useRef } from "react";
import { z } from "zod";

import {
  defaultSttModel,
  StudioMusic,
  StudioSpeech,
  StudioTranscribe,
} from "../_shared/audio-forms";
import { CommercialUseOverview } from "../_shared/commercial-use-overview";
import { CreateAnswerSection } from "../_shared/create-answer";
import { ImageModeLinks } from "../_shared/image-modes";
import { StudioSound } from "../_shared/sound-form";
import { StudioSessionRetry } from "../_shared/studio-session-retry";
import { StudioShell } from "../_shared/studio-shell";
import { StudioUpscale } from "../_shared/upscale-form";
import { StudioImage, StudioVideo } from "../_shared/visual-forms";
import type { CreatePageData } from "./page";

const submitLabel = {
  image: "submitImage",
  video: "submitVideo",
  music: "submitMusic",
  sound: "submitSound",
  speech: "submitSpeech",
  transcribe: "submitTranscribe",
} as const;

function UnavailableModel({
  locale,
  kind,
  imageMode,
  selection,
  alternatives,
}: Pick<CreatePageData, "locale" | "kind"> & {
  imageMode: ReturnType<typeof parseImageMode> | undefined;
  selection: Extract<
    ReturnType<typeof resolveRequestedModel<StudioModel>>,
    { status: "unavailable" | "unknown" }
  >;
  alternatives: readonly StudioModel[];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const search = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const fieldId = useId();
  const lastRefresh = useRef<number | undefined>(undefined);
  const request =
    selection.status === "unavailable" ? selection.request : undefined;
  const pausedUntil = request?.pausedUntil;

  useEffect((): (() => void) | undefined => {
    if (pausedUntil === undefined || lastRefresh.current === pausedUntil) {
      return undefined;
    }
    const timer = setTimeout(
      () => {
        lastRefresh.current = pausedUntil;
        router.refresh();
      },
      Math.max(0, pausedUntil - Date.now()),
    );
    return (): void => clearTimeout(timer);
  }, [pausedUntil, router]);

  return (
    <Div className="flex min-w-0 flex-col gap-3 p-5 sm:p-6">
      {imageMode && <ImageModeLinks mode={imageMode} locale={locale} />}
      <Label htmlFor={fieldId}>
        {t(kind === "speech" ? "voice" : "model")}
      </Label>
      <Select
        value={selection.id}
        onValueChange={(id) => {
          const params = new URLSearchParams(search);
          params.set(CREATE_MODEL_PARAM[kind], id);
          router.push(`${pathname}?${params}`, { scroll: false });
        }}
        disabled={!alternatives.length}
      >
        <SelectTrigger
          id={fieldId}
          className="h-auto min-h-11 w-full break-all text-left"
        >
          <SelectValue>{request?.name ?? selection.id}</SelectValue>
        </SelectTrigger>
        <SelectContent
          position="popper"
          className="max-h-72 max-w-[calc(100vw-2rem)]"
        >
          {alternatives.map((model) => (
            <SelectItem key={model.id} value={model.id}>
              {model.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <P className="text-sm text-muted-foreground">
        {t(request ? "requestedModelUnavailable" : "requestedModelUnknown", {
          model: request?.name ?? selection.id,
        })}
      </P>
      {alternatives.length > 0 && (
        <P className="text-sm text-muted-foreground">
          {t("chooseAvailableModel")}
        </P>
      )}
      <Button type="button" disabled className="self-start">
        {t(
          imageMode === "edit"
            ? "submitEdit"
            : imageMode === "upscale"
              ? "submitUpscale"
              : submitLabel[kind],
        )}
      </Button>
    </Div>
  );
}

function GenerationForm({
  locale,
  kind,
  models,
  modelRequests,
  upscaler,
  platform,
  user,
  defaults,
}: CreatePageData): JSX.Element {
  const logger = useLogger();
  const search = useSearchParams();
  const settings = parseSettingsParam(search.get(CREATE_SETTINGS_PARAM));
  const modelParam = CREATE_MODEL_PARAM[kind];
  const presetModel = settings?.[modelParam];
  const asked =
    search.get(modelParam) ??
    (typeof presetModel === "string" ? presetModel : undefined);
  const imageMode =
    kind === "image" ? parseImageMode(search.get(IMAGE_MODE_PARAM)) : undefined;
  const savedModel =
    kind === "image" && imageMode !== "upscale"
      ? defaults.image.model
      : kind === "video"
        ? defaults.video.model
        : undefined;
  const sourceImage =
    typeof settings?.inputMediaUrl === "string"
      ? settings.inputMediaUrl
      : undefined;
  const offered =
    imageMode === "upscale"
      ? upscaler
        ? [upscaler]
        : []
      : imageMode === "edit" || (kind === "image" && sourceImage)
        ? models.filter((model) => model.acceptsImage)
        : models;
  const selection = resolveRequestedModel(
    asked ?? savedModel,
    offered,
    modelRequests,
  );
  const frames =
    kind === "video"
      ? videoDefinitions.POST.requestSchema.shape.frameReferences.safeParse(
          settings?.frameReferences,
        ).data
      : undefined;
  if (selection.status === "unavailable" || selection.status === "unknown") {
    return (
      <UnavailableModel
        locale={locale}
        kind={kind}
        imageMode={imageMode}
        selection={selection}
        alternatives={offered.filter((model) => {
          if (kind === "video" && frames?.length) {
            const needs = videoFrameNeeds(frames);
            const id = z.enum(VideoGenModelId).safeParse(model.id).data;
            const capabilities = id && videoGenModelCapabilities(id);
            return (
              (!needs.image || model.acceptsImage) &&
              (!needs.lastFrame ||
                Boolean(capabilities && capabilities.acceptsEndFrame))
            );
          }
          return (
            imageMode === "edit" || Boolean(sourceImage) || !model.requiresImage
          );
        })}
      />
    );
  }
  const transcriptionLanguage = sttLanguageSchema.safeParse(
    settings?.language,
  ).data;
  const model =
    selection.status === "ready"
      ? selection.model
      : ((kind === "transcribe"
          ? defaultSttModel(offered, transcriptionLanguage)
          : undefined) ??
        (kind === "sound"
          ? findStudioModel(offered, DEFAULT_SOUND_EFFECT_MODEL)
          : undefined) ??
        offered.find(
          (candidate) => !candidate.requiresImage && !candidate.requiresConsent,
        ) ??
        offered[0]);
  const props = { logger, locale, platform, user };
  const refresh = (): void => {
    refreshStudioHistory(logger, kind);
    refreshStudioHistory(logger, undefined);
  };
  const mutationOptions = {
    onSuccess: refresh,
    onError: refresh,
    // A phone that lost the response mid-run (iOS app switch) finds the run
    // by its request id: the form then points to the history instead of an
    // error, and the loss is not reported as a failed generation.
    confirmLostWrite: (requestId: string): Promise<boolean> =>
      confirmStudioRunStarted({ requestId, user, logger, locale }),
  };
  const unavailable = (
    <Div className="p-5">
      {scopedTranslation.scopedT(locale).t("unavailable")}
    </Div>
  );
  if (imageMode === "upscale") {
    if (!upscaler) {
      return unavailable;
    }
    const scale =
      typeof settings?.scale === "number" && isUpscaleFactor(settings.scale)
        ? settings.scale
        : undefined;
    return (
      <EndpointsPage
        {...props}
        endpoint={upscaleDefinitions}
        widget={<StudioUpscale upscaler={upscaler} />}
        endpointOptions={{
          create: {
            formOptions: { persistForm: false },
            initialState: {
              inputMediaUrl: sourceImage,
              scale,
              saveToStudio: true,
            },
            mutationOptions,
          },
        }}
      />
    );
  }
  if (!model) {
    return imageMode === "edit" ? (
      <Div className="p-5">
        {scopedTranslation.scopedT(locale).t("noEditModels")}
      </Div>
    ) : (
      unavailable
    );
  }
  const prompt =
    typeof settings?.prompt === "string" ? settings.prompt : undefined;
  const presetSettings =
    presetModel === undefined || presetModel === model.id ? settings : null;
  switch (kind) {
    case "image": {
      const id = z.enum(ImageGenModelId).parse(model.id);
      const parsed = presetSettings
        ? imageDefinitions.POST.requestSchema.safeParse({
            ...presetSettings,
            model: id,
          })
        : undefined;
      const preset = parsed?.success ? parsed.data : undefined;
      // Saved format, as far as this model supports it. The form always
      // sends a ratio ("auto" = none), so the server never adds one.
      const fitted = fitImageDefaults(
        defaults.image,
        imageRouteSupport(id),
        Boolean(sourceImage),
      );
      return (
        <EndpointsPage
          {...props}
          endpoint={imageDefinitions}
          widget={
            <StudioImage
              models={offered}
              mode={imageMode === "edit" ? "edit" : "generate"}
              defaults={defaults}
            />
          }
          endpointOptions={{
            create: {
              formOptions: { persistForm: false },
              initialState: preset
                ? {
                    ...preset,
                    aspectRatio: preset.aspectRatio ?? "auto",
                    saveToStudio: true,
                  }
                : {
                    model: id,
                    prompt,
                    inputMediaUrl: sourceImage,
                    aspectRatio: fitted.aspectRatio ?? "auto",
                    ...(fitted.size && { size: fitted.size }),
                    ...(fitted.quality && { quality: fitted.quality }),
                    saveToStudio: true,
                  },
              mutationOptions,
            },
          }}
        />
      );
    }
    case "video": {
      const id = z.enum(VideoGenModelId).parse(model.id);
      const parsed = presetSettings
        ? videoDefinitions.POST.requestSchema.safeParse({
            ...presetSettings,
            model: id,
          })
        : undefined;
      const preset = parsed?.success ? parsed.data : undefined;
      const route = getVideoGenModelById(preset?.model ?? id);
      // Saved format, as far as this model supports it; "Run again" keeps
      // the run's own values.
      const fitted: ReturnType<typeof fitVideoDefaults> = preset
        ? {}
        : fitVideoDefaults(defaults.video, videoRouteSupport(id, false));
      const wanted = preset?.resolution ?? fitted.resolution;
      const resolution =
        wanted && route?.supportedResolutions?.includes(wanted)
          ? wanted
          : cheapestVideoResolution(route);
      return (
        <EndpointsPage
          {...props}
          endpoint={videoDefinitions}
          widget={<StudioVideo models={models} defaults={defaults} />}
          endpointOptions={{
            create: {
              formOptions: { persistForm: false },
              initialState: {
                model: id,
                prompt,
                frameReferences: frames,
                ...preset,
                aspectRatio:
                  preset?.aspectRatio ?? fitted.aspectRatio ?? "auto",
                resolution,
                duration:
                  preset?.duration ??
                  fitted.duration ??
                  route?.defaultDurationSeconds,
                quotedCredits: undefined,
                saveToStudio: true,
              },
              mutationOptions,
            },
          }}
        />
      );
    }
    case "music": {
      const id = z.enum(MusicGenModelId).parse(model.id);
      const route = getMusicGenModelById(id);
      const duration =
        Object.values(MusicDuration).find((v) =>
          route?.supportedDurations?.includes(v),
        ) ?? MusicDuration.SHORT;
      const parsed = presetSettings
        ? musicDefinitions.POST.requestSchema.safeParse({
            duration,
            ...presetSettings,
            model: id,
          })
        : undefined;
      const preset = parsed?.success ? parsed.data : undefined;
      return (
        <EndpointsPage
          {...props}
          endpoint={musicDefinitions}
          widget={<StudioMusic models={models} />}
          endpointOptions={{
            create: {
              formOptions: { persistForm: false },
              initialState: preset
                ? { ...preset, saveToStudio: true }
                : { model: id, duration, prompt, saveToStudio: true },
              mutationOptions,
            },
          }}
        />
      );
    }
    case "sound": {
      const id = z.enum(SoundEffectModelId).parse(model.id);
      const parsed = presetSettings
        ? soundDefinitions.POST.requestSchema.safeParse({
            ...presetSettings,
            model: id,
          })
        : undefined;
      const preset = parsed?.success ? parsed.data : undefined;
      return (
        <EndpointsPage
          {...props}
          endpoint={soundDefinitions}
          widget={<StudioSound models={models} />}
          endpointOptions={{
            create: {
              formOptions: { persistForm: false },
              initialState: preset
                ? { ...preset, saveToStudio: true }
                : {
                    model: id,
                    prompt,
                    durationSeconds: getSoundEffectModel(id).defaultSeconds,
                    saveToStudio: true,
                  },
              mutationOptions,
            },
          }}
        />
      );
    }
    case "speech": {
      const id = z.enum(TtsModelId).parse(model.id);
      const text =
        typeof settings?.text === "string" ? settings.text : undefined;
      const language = ttsLanguageSchema.safeParse(settings?.language).data;
      return (
        <EndpointsPage
          {...props}
          endpoint={ttsDefinitions}
          widget={<StudioSpeech models={models} />}
          endpointOptions={{
            create: {
              formOptions: { persistForm: false },
              initialState: { voiceId: id, text, language, saveToStudio: true },
              mutationOptions,
            },
          }}
        />
      );
    }
    case "transcribe": {
      const id = z.enum(SttModelId).parse(model.id);
      return (
        <EndpointsPage
          {...props}
          endpoint={sttDefinitions}
          widget={<StudioTranscribe models={models} />}
          endpointOptions={{
            create: {
              formOptions: { persistForm: false },
              initialState: {
                modelId: id,
                language: transcriptionLanguage,
                saveToStudio: true,
              },
              mutationOptions,
            },
          }}
        />
      );
    }
  }
}

export function CreatePageClient(data: CreatePageData): JSX.Element {
  // A new "Run again" preset remounts the form with those values.
  const search = useSearchParams();
  const preset = search.get(CREATE_SETTINGS_PARAM) ?? "";
  const mode = search.get(IMAGE_MODE_PARAM) ?? "";
  const model = search.get(CREATE_MODEL_PARAM[data.kind]);
  const needsGuestSession =
    !data.crawlerDocument && data.user.isPublic && !data.user.leadId;
  return (
    <StudioShell locale={data.locale} kind={data.kind}>
      {/* Desktop: the history panel takes the form card's height and
          scrolls on its own, so a long history never pushes the license
          table and the guide below out of reach. */}
      {needsGuestSession ? (
        <StudioSessionRetry locale={data.locale} />
      ) : (
        <Div
          className={
            data.crawlerDocument
              ? "min-w-0"
              : "grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-6"
          }
        >
          <Div className="min-w-0 rounded-2xl border bg-card shadow-sm">
            <GenerationForm
              key={JSON.stringify([data.kind, mode, model, preset])}
              {...data}
            />
          </Div>
          {!data.crawlerDocument && (
            <Div className="relative min-w-0 overflow-hidden rounded-2xl border bg-card lg:min-h-[32rem]">
              <Div className="studio-history-panel max-h-[min(40rem,75svh)] overflow-y-auto px-4 pb-6 sm:px-6 lg:absolute lg:inset-0 lg:max-h-none lg:overscroll-contain">
                <StudioHistory
                  locale={data.locale}
                  user={data.user}
                  platform={data.platform}
                  kind={data.kind}
                  initialData={data.history}
                />
              </Div>
              <Div
                aria-hidden={true}
                className="pointer-events-none absolute inset-x-0 bottom-0 h-8 rounded-b-2xl bg-gradient-to-t from-card to-transparent"
              />
            </Div>
          )}
        </Div>
      )}
      <CommercialUseOverview
        locale={data.locale}
        rows={data.commercialUse}
        className="mt-8 scroll-mt-24 sm:mt-10"
      />
      <CreateAnswerSection
        locale={data.locale}
        kind={data.kind}
        models={data.models}
      />
    </StudioShell>
  );
}
