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
import { useEffect, useRef, useState } from "react";
import { z } from "zod";

import type definition from "./definition";

const draftSchema = z.object({ subject: z.string(), body: z.string() });

const editionSchema = z.object({ selection: z.string(), id: z.uuid() });

export function useNewsletterDraft(
  companyId: string | undefined,
): [
  boolean,
  (selection: Record<string, string | number>) => string,
  () => void,
] {
  const form = useWidgetForm<typeof definition.POST>();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const interactive = useWidgetIsInteractive();
  const key =
    interactive && user.id
      ? `newsletter-draft:${user.id}${companyId ? `:${companyId}` : ""}`
      : null;
  const edition = useRef<z.infer<typeof editionSchema> | undefined>(undefined);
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
          form.reset({
            ...draft.data,
            companyId,
            platformNewsletter: form.getValues("platformNewsletter"),
          });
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
  }, [companyId, form, key, logger]);

  return [
    key !== null && storedKey === key,
    (selection): string => {
      const serialized = JSON.stringify(selection);
      if (edition.current?.selection === serialized) {
        return edition.current.id;
      }
      const storageKey = key ? `${key}:edition` : null;
      const saved = storageKey ? getSessionItem(storageKey, logger) : null;
      if (saved) {
        try {
          const parsed = editionSchema.safeParse(JSON.parse(saved));
          if (parsed.success && parsed.data.selection === serialized) {
            edition.current = parsed.data;
            return parsed.data.id;
          }
        } catch {
          if (storageKey) {
            removeSessionItem(storageKey, logger);
          }
        }
      }
      const id = crypto.randomUUID();
      edition.current = { selection: serialized, id };
      if (storageKey) {
        setSessionItem(storageKey, JSON.stringify(edition.current), logger);
      }
      return id;
    },
    (): void => {
      edition.current = undefined;
      if (key) {
        removeSessionItem(key, logger);
        removeSessionItem(`${key}:edition`, logger);
      }
      setStoredKey(null);
    },
  ];
}
