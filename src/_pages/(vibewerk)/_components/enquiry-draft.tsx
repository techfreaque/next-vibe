"use client";

import { Button } from "next-vibe/ui/components/button";
import { Link } from "next-vibe/ui/components/link";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { getElementById } from "next-vibe/ui/lib/dom";
import {
  getSessionItem,
  removeSessionItem,
  setSessionItem,
} from "next-vibe/ui/lib/storage";
import type { JSX, ReactNode } from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { CONTACT_ID } from "./frame";

export const ENQUIRY_MESSAGE_ID = "enquiry-message";

/** Leads to the enquiry. The cursor waits behind the sentence. */
export function openEnquiry(): void {
  getElementById(CONTACT_ID)?.scrollIntoView({ block: "start" });
  getElementById(ENQUIRY_MESSAGE_ID)?.focus({ preventScroll: true });
}

/** What the visitor typed, kept in this tab when page or language change. */
const STORAGE_KEYS = {
  message: "vibewerk.enquiry.message",
  name: "vibewerk.enquiry.name",
  email: "vibewerk.enquiry.email",
} as const;

/** One field of the enquiry. Own words survive a new page, a prefill does not. */
export function useTyped(
  field: keyof typeof STORAGE_KEYS,
  first = "",
): [
  value: string,
  type: (value: string) => void,
  fill: (value: string) => void,
] {
  const logger = useLogger();
  const [value, setValue] = useState(first);
  useEffect(() => {
    const typed = getSessionItem(STORAGE_KEYS[field], logger);
    if (typed) {
      // oxlint-disable-next-line react/set-state-in-effect -- only the browser knows the kept text, after hydration
      setValue(typed);
    }
  }, [field, logger]);
  const type = useCallback(
    (next: string): void => {
      setValue(next);
      if (next.trim() === "") {
        removeSessionItem(STORAGE_KEYS[field], logger);
      } else {
        setSessionItem(STORAGE_KEYS[field], next, logger);
      }
    },
    [field, logger],
  );
  return [value, type, setValue];
}

interface EnquiryDraft {
  message: string;
  write: (message: string) => void;
  /** The message without a sentence the page put there. */
  own: string;
  /** Opens the enquiry with a first sentence. Never replaces own words. */
  start: (sentence: string) => void;
}

const EnquiryDraftContext = createContext<EnquiryDraft>({
  message: "",
  write: () => undefined,
  own: "",
  start: () => undefined,
});

/** The enquiry at the end of the page knows which button led to it. */
export function EnquiryDraftProvider({
  first = "",
  children,
}: {
  /** Stands in the enquiry from the start. */
  first?: string;
  children: ReactNode;
}): JSX.Element {
  const [message, write, fill] = useTyped("message", first);
  const [started, setStarted] = useState(first);
  const value = useMemo(() => {
    const untouched = message.trim() === "" || message === started;
    return {
      message,
      write,
      own: untouched ? "" : message,
      start: (sentence: string): void => {
        if (untouched) {
          fill(sentence);
          setStarted(sentence);
        }
      },
    };
  }, [message, started, write, fill]);
  return (
    <EnquiryDraftContext.Provider value={value}>
      {children}
    </EnquiryDraftContext.Provider>
  );
}

export function useEnquiryDraft(): EnquiryDraft {
  return useContext(EnquiryDraftContext);
}

/** Leads to the form, with a first sentence already in it. */
export function EnquiryButton({
  sentence,
  className,
  children,
}: {
  sentence: string;
  className: string;
  children: ReactNode;
}): JSX.Element {
  const { start } = useEnquiryDraft();
  return (
    <Button asChild size="lg" variant="outline" className={className}>
      <Link href={`#${CONTACT_ID}`} onClick={() => start(sentence)}>
        {children}
      </Link>
    </Button>
  );
}
