"use client";

import {
  getSessionItem,
  removeSessionItem,
  setSessionItem,
} from "next-vibe/ui/lib/storage";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEffect, useState } from "react";
import { z } from "zod";

import type definition from "./definition";

const draftSchema = z.object({ subject: z.string(), body: z.string() });

export function useNewsletterDraft(): boolean {
  const form = useWidgetForm<typeof definition.POST>();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const interactive = useWidgetIsInteractive();
  const key = interactive && user.id ? `newsletter-draft:${user.id}` : null;
  const [storedKey, setStoredKey] = useState<string | null>(null);

  useEffect(() => {
    if (!key || !form) {
      return undefined;
    }
    let active = true;
    queueMicrotask(() => {
      if (!active || form.getValues("subject") || form.getValues("body")) {
        return;
      }
      const saved = getSessionItem(key, logger);
      if (!saved) {
        return;
      }
      try {
        const draft = draftSchema.safeParse(JSON.parse(saved));
        if (draft.success) {
          form.reset(draft.data);
          setStoredKey(key);
        }
      } catch {
        removeSessionItem(key, logger);
      }
    });

    const subscription = form.watch((values, { name }) => {
      if (name !== "subject" && name !== "body") {
        return;
      }
      const subject = values.subject ?? "";
      const body = values.body ?? "";
      if (!subject && !body) {
        removeSessionItem(key, logger);
        setStoredKey(null);
        return;
      }
      const draft = JSON.stringify({ subject, body });
      setSessionItem(key, draft, logger);
      setStoredKey(getSessionItem(key, logger) === draft ? key : null);
    });
    return (): void => {
      active = false;
      subscription.unsubscribe();
    };
  }, [form, key, logger]);

  return key !== null && storedKey === key;
}
