import { CREDIT_VALUE_USD } from "@/products/constants";

import { ApiProvider, chargeForRouteCredits } from "../../models/models";

// https://api.nano-gpt.com/api/v1/video-models (2026-12-28)
export enum VideoUpscaleModelId {
  SEEDVR2 = "seedvr2-video-upscaler",
}

export const VIDEO_UPSCALE_ROUTE = {
  id: VideoUpscaleModelId.SEEDVR2,
  name: "SeedVR2",
  providerModel: VideoUpscaleModelId.SEEDVR2,
  apiProvider: ApiProvider.NANO_GPT,
};
export const VIDEO_UPSCALE_ALIAS = "upscale_video";
export const VIDEO_UPSCALE_RESOLUTIONS = ["720p", "1080p"] as const;
export type VideoUpscaleResolution = (typeof VIDEO_UPSCALE_RESOLUTIONS)[number];

export const VIDEO_UPSCALE_MAX_BYTES = 4_000_000;
export const VIDEO_UPSCALE_MAX_SECONDS = 600;
const VIDEO_UPSCALE_MIN_BILLABLE_SECONDS = 3;
const USD_PER_SECOND: Record<VideoUpscaleResolution, number> = {
  "720p": 0.02,
  "1080p": 0.04,
};

export function videoUpscalePrice(
  seconds: number,
  resolution: VideoUpscaleResolution,
): { upstreamUsd: number; credits: number } {
  const billable = Math.max(
    VIDEO_UPSCALE_MIN_BILLABLE_SECONDS,
    Math.ceil(seconds),
  );
  const upstreamUsd = billable * USD_PER_SECOND[resolution];
  return {
    upstreamUsd,
    credits: chargeForRouteCredits(
      VIDEO_UPSCALE_ROUTE,
      USD_PER_SECOND[resolution] / CREDIT_VALUE_USD,
      billable,
    ),
  };
}
