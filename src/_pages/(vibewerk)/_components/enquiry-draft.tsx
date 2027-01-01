"use client";

import { Button } from "next-vibe/ui/components/button";
import { Link } from "next-vibe/ui/components/link";
import type { JSX, ReactNode } from "react";
import { createContext, useContext, useMemo, useState } from "react";

import { CONTACT_ID } from "./frame";

interface EnquiryDraft {
  message: string;
  write: (message: string) => void;
  /** Opens the enquiry with a first sentence. Never replaces own words. */
  start: (sentence: string) => void;
}

const EnquiryDraftContext = createContext<EnquiryDraft>({
  message: "",
  write: () => undefined,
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
  const [message, write] = useState(first);
  const [started, setStarted] = useState(first);
  const value = useMemo(
    () => ({
      message,
      write,
      start: (sentence: string): void => {
        if (message.trim() === "" || message === started) {
          write(sentence);
          setStarted(sentence);
        }
      },
    }),
    [message, started],
  );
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
