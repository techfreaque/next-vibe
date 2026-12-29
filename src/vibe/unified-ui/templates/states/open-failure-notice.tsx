"use client";

import {
  ToastAction,
  type ToastActionProps,
} from "next-vibe/ui/components/toast";
import { toast } from "next-vibe/ui/hooks/use-toast";
import { addWindowListener } from "next-vibe/ui/lib/dom";
import { isOnline } from "next-vibe/ui/lib/media";
import { type ReactElement, useEffect } from "react";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import {
  buildSkewedBundleAsset,
  handleChunkLoadFailure,
  isChunkLoadError,
  isChunkReloadPending,
} from "../../../logger/chunk-reload";
import { claimErrorReport } from "../../../logger/client-context";
import type { EndpointLogger } from "../../../logger/types";
import {
  type NavigationOpenFailure,
  useNavigationOpenFailure,
} from "../../hooks/use-navigation-stack";
import { scopedTranslation } from "./i18n";

function reportOpenFailure(
  { endpoint, error }: NavigationOpenFailure,
  logger: EndpointLogger,
): void {
  const context = {
    endpoint: endpoint.path.join("/"),
    method: endpoint.method,
  };
  const skewedAsset = buildSkewedBundleAsset(error);
  if (isChunkLoadError(error) || skewedAsset !== null) {
    handleChunkLoadFailure(logger, {
      source: "navigation",
      error,
      context: { ...context, skewedAsset },
    });
    return;
  }
  logger.error("View could not be loaded", error, context);
}

function retryAction(
  label: string,
  retry: () => void,
): ReactElement<ToastActionProps> {
  return (
    <ToastAction altText={label} onClick={retry}>
      {label}
    </ToastAction>
  );
}

/**
 * Says that a clicked view did not load and offers it again. A toast, because
 * the page stays usable and the click can be far down in it.
 */
export function OpenFailureNotice({
  locale,
  logger,
}: {
  locale: CountryLanguage;
  logger: EndpointLogger;
}): null {
  const failure = useNavigationOpenFailure();

  useEffect(() => {
    if (!failure) {
      return undefined;
    }
    // The page loads the current build as soon as it is online: that is the
    // retry, and the wanted view has to be in the URL first. Listens before the
    // report, whose own listener starts the reload.
    const stopListening = addWindowListener("online", () => {
      if (isChunkReloadPending()) {
        failure.keepInUrl();
      }
    });
    if (claimErrorReport(failure.error)) {
      reportOpenFailure(failure, logger);
      if (isChunkReloadPending() && isOnline()) {
        failure.keepInUrl();
      }
    }
    if (isChunkReloadPending() && isOnline()) {
      return stopListening;
    }
    const { t } = scopedTranslation.scopedT(locale);
    const notice = toast({
      variant: "destructive",
      title: t("failed"),
      duration: Number.POSITIVE_INFINITY,
      action: retryAction(t("retry"), failure.retry),
    });
    return (): void => {
      stopListening();
      notice.dismiss();
    };
  }, [failure, locale, logger]);

  return null;
}
