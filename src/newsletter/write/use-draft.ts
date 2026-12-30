"use client";

import { Languages } from "next-vibe/core/i18n/core/config";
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
import { useCallback, useEffect, useRef, useState } from "react";
import { z } from "zod";

import type definition from "./definition";

const editionSchema = z.object({ selection: z.string(), id: z.uuid() });
const draftSchema = z.object({
  subject: z.string(),
  body: z.string(),
  step: z.enum(["write", "preview", "recipients", "send"]).catch("write"),
  audienceChoice: z
    .union([z.enum(Languages), z.literal("all"), z.literal("individual")])
    .catch("all"),
  pickedEmails: z.array(z.email()).catch([]),
  edition: editionSchema.optional().catch(undefined),
});
type Draft = z.infer<typeof draftSchema>;
type DraftStep = Draft["step"];
type AudienceChoice = Draft["audienceChoice"];
type EditionSelection = Record<string, string | number>;

const emptyDraft: Draft = {
  subject: "",
  body: "",
  step: "write",
  audienceChoice: "all",
  pickedEmails: [],
};

interface DraftState {
  key: string | null;
  draft: Draft;
  status: "empty" | "saved" | "failed";
}

interface NewsletterDraft {
  ready: boolean;
  draftSaved: boolean;
  saveFailed: boolean;
  step: DraftStep;
  setStep: (step: DraftStep) => void;
  audienceChoice: AudienceChoice;
  setAudienceChoice: (choice: AudienceChoice) => void;
  pickedEmails: ReadonlySet<string>;
  setPickedEmails: (
    update:
      | ReadonlySet<string>
      | ((previous: ReadonlySet<string>) => ReadonlySet<string>),
  ) => void;
  getEditionId: (selection: EditionSelection) => string;
  clearDraft: () => void;
}

function readRecord<T>(
  raw: string | null,
  schema: z.ZodType<T>,
): T | undefined {
  if (!raw) {
    return undefined;
  }
  try {
    return schema.safeParse(JSON.parse(raw)).data;
  } catch {
    return undefined;
  }
}

function normalizeDraft(draft: Draft): Draft {
  if (!draft.subject && !draft.body) {
    return emptyDraft;
  }
  if (!draft.subject.trim() || !draft.body.trim()) {
    return { ...draft, step: "write" };
  }
  return draft;
}

export function useNewsletterDraft(
  companyId: string | undefined,
): NewsletterDraft {
  const form = useWidgetForm<typeof definition.POST>();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const interactive = useWidgetIsInteractive();
  const key =
    interactive && user.id
      ? `newsletter-draft:${user.id}${companyId ? `:${companyId}` : ""}`
      : null;
  const [state, setState] = useState<DraftState>();
  const current = useRef<DraftState | undefined>(undefined);

  const update = useCallback((next: DraftState): void => {
    current.current = next;
    setState(next);
  }, []);

  const save = useCallback(
    (draft: Draft): void => {
      const normalized = normalizeDraft(draft);
      if (normalized === emptyDraft) {
        if (key) {
          removeSessionItem(key, logger);
          removeSessionItem(`${key}:edition`, logger);
        }
        update({ key, draft: emptyDraft, status: "empty" });
        return;
      }

      const serialized = JSON.stringify(normalized);
      if (key) {
        setSessionItem(key, serialized, logger);
      }
      const saved = key !== null && getSessionItem(key, logger) === serialized;
      if (key && saved && normalized.edition) {
        removeSessionItem(`${key}:edition`, logger);
      }
      update({ key, draft: normalized, status: saved ? "saved" : "failed" });
    },
    [key, logger, update],
  );

  useEffect(() => {
    if (!interactive || !form) {
      return undefined;
    }
    const lifetime = new AbortController();

    function restore(draft: Draft): void {
      const values = form.getValues();
      if (values.subject !== draft.subject || values.body !== draft.body) {
        form.setValues({ ...values, subject: draft.subject, body: draft.body });
      }
    }

    // Wait for the containing endpoint to apply its initial scope and form values.
    queueMicrotask(() => {
      if (lifetime.signal.aborted) {
        return;
      }
      const saved = key
        ? readRecord(getSessionItem(key, logger), draftSchema)
        : undefined;
      const previous = current.current;
      if (previous?.key === key) {
        restore(previous.draft);
        return;
      }
      if (saved) {
        const edition =
          saved.edition ??
          (key
            ? readRecord(
                getSessionItem(`${key}:edition`, logger),
                editionSchema,
              )
            : undefined);
        const draft = normalizeDraft({ ...saved, edition });
        update({
          key,
          draft,
          status: draft === emptyDraft ? "empty" : "saved",
        });
        restore(draft);
        return;
      }
      update({
        key,
        draft: {
          ...emptyDraft,
          subject: form.getValues("subject") ?? "",
          body: form.getValues("body") ?? "",
        },
        status: "empty",
      });
    });

    const subscription = form.watch((values, { name }) => {
      const loaded = current.current;
      if (!loaded || loaded.key !== key) {
        return;
      }
      if (!name) {
        // Endpoint resets for the same scope should keep the active newsletter draft.
        queueMicrotask(() => {
          const scope = form.getValues("platformNewsletter")
            ? undefined
            : form.getValues("companyId");
          if (
            !lifetime.signal.aborted &&
            companyId === scope &&
            current.current === loaded
          ) {
            restore(loaded.draft);
          }
        });
        return;
      }
      if (name !== "subject" && name !== "body") {
        return;
      }
      const subject = values.subject ?? "";
      const body = values.body ?? "";
      if (subject !== loaded.draft.subject || body !== loaded.draft.body) {
        save({ ...loaded.draft, subject, body });
      }
    });
    return (): void => {
      lifetime.abort();
      subscription.unsubscribe();
    };
  }, [companyId, form, interactive, key, logger, save, update]);

  const loaded = state?.key === key ? state : undefined;
  const draft = loaded?.draft ?? emptyDraft;

  function updateDraft(patch: Partial<Draft>): void {
    const latest = current.current;
    if (latest?.key === key) {
      save({ ...latest.draft, ...patch });
    }
  }

  return {
    ready: !interactive || loaded !== undefined,
    draftSaved: loaded?.status === "saved",
    saveFailed: loaded?.status === "failed",
    step: draft.step,
    setStep: (step) => updateDraft({ step }),
    audienceChoice: draft.audienceChoice,
    setAudienceChoice: (audienceChoice) => updateDraft({ audienceChoice }),
    pickedEmails: new Set(draft.pickedEmails),
    setPickedEmails: (selection) => {
      const latest = current.current;
      if (latest?.key === key) {
        const emails =
          typeof selection === "function"
            ? selection(new Set(latest.draft.pickedEmails))
            : selection;
        updateDraft({ pickedEmails: [...emails] });
      }
    },
    getEditionId: (selection) => {
      const serialized = JSON.stringify(selection);
      const latest = current.current;
      const existing = latest?.key === key ? latest.draft.edition : undefined;
      if (existing?.selection === serialized) {
        return existing.id;
      }
      const id = crypto.randomUUID();
      updateDraft({ edition: { selection: serialized, id } });
      return id;
    },
    clearDraft: () => save(emptyDraft),
  };
}
