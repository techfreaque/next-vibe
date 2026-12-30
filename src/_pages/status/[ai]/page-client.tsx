"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { Platform } from "next-vibe/platforms/platforms";
import type { JSX } from "react";

import {
  BreadcrumbTrail,
  type BreadcrumbTrailItem,
} from "@/_pages/story/_shared/breadcrumbs";
import type { AiStatusResponse } from "@/status/ai/definition";

import { AiStatusEndpoint, StatusFrame } from "../page-client";

export interface AiStatusPageData {
  locale: CountryLanguage;
  viewer: JwtPayloadType;
  platform: Platform;
  title: string;
  breadcrumbs: readonly BreadcrumbTrailItem[];
  ai: AiStatusResponse | undefined;
}

export function AiStatusPublicPage({
  title,
  breadcrumbs,
  ...data
}: AiStatusPageData): JSX.Element {
  return (
    <StatusFrame title={title} above={<BreadcrumbTrail items={breadcrumbs} />}>
      <AiStatusEndpoint {...data} />
    </StatusFrame>
  );
}
