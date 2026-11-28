"use client";

/**
 * Refetch endpoint data after a client-side language switch.
 *
 * Query keys are locale-free (endpoint + urlPathParams + cache-key fields, the
 * same keys the WS emitters patch), so a language switch keeps the cached
 * data on screen and re-runs every active query with the new locale
 * (translated labels, localized server text) in the background.
 */

import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "next-vibe/core/i18n/core/client";
import { useEffect, useRef } from "react";

export function LocaleQueryRefresh(): null {
  const { language } = useTranslation();
  const client = useQueryClient();
  const previous = useRef(language);
  useEffect(() => {
    if (previous.current === language) {
      return;
    }
    previous.current = language;
    void client.invalidateQueries();
  }, [client, language]);
  return null;
}
