"use client";

import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { permissionsRegistry } from "next-vibe/core/permissions/registry";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { useMemo } from "react";

import type { HelpGetResponseOutput } from "../definition";

export interface TodayViewer {
  locale: CountryLanguage;
  logger: EndpointLogger;
  user: JwtPayloadType;
  platform: Platform;
  destinations: HelpGetResponseOutput["adminCatalogDestinations"];
  onOpen: (alias: string, args?: Record<string, string>) => void;
}

export function canReadToday(
  endpoint: CreateApiEndpointAny,
  viewer: TodayViewer,
): boolean {
  return permissionsRegistry.validateEndpointAccess(
    endpoint,
    viewer.user,
    viewer.platform,
  ).allowed;
}

export function canOpenToday(viewer: TodayViewer, alias: string): boolean {
  return !!viewer.destinations && Object.hasOwn(viewer.destinations, alias);
}

export function useTodayOptions<TInput>(
  viewer: TodayViewer,
  source: string,
  initialState: TInput,
  enabled: boolean,
  binding?: string,
): {
  read: {
    initialState: TInput;
    formOptions: { autoSubmit: false; persistForm: false };
    queryOptions: {
      enabled: boolean;
      queryKey: string;
      staleTime: 0;
      refetchOnWindowFocus: true;
    };
  };
} {
  const { locale, user } = viewer;
  const queryKey = JSON.stringify([
    "tools-today",
    source,
    user.isPublic ? user.leadId : user.id,
    user.roles,
    locale,
    binding,
  ]);
  return useMemo(
    () => ({
      read: {
        initialState,
        formOptions: { autoSubmit: false, persistForm: false },
        queryOptions: {
          enabled,
          queryKey,
          staleTime: 0,
          refetchOnWindowFocus: true,
        },
      },
    }),
    [enabled, initialState, queryKey],
  );
}

export function missingTodayRead(
  enabled: boolean,
  data: boolean,
  read: { isFetching: boolean; status: string },
): "pending" | "failed" | undefined {
  if (!enabled || data) {
    return undefined;
  }
  return read.isFetching || read.status === "loading" ? "pending" : "failed";
}
