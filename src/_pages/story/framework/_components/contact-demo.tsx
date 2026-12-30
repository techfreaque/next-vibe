"use client";

import { Details } from "next-vibe/ui/components/details";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { Globe } from "next-vibe/ui/components/icons/Globe";
import { Span } from "next-vibe/ui/components/span";
import { Summary } from "next-vibe/ui/components/summary";
import { getElementById } from "next-vibe/ui/lib/dom";
import { type JSX, type ReactNode, useId, useSyncExternalStore } from "react";

const desktopQuery = "(min-width: 48rem)";

function subscribe(onChange: () => void): () => void {
  if (typeof globalThis.matchMedia !== "function") {
    return () => undefined;
  }
  const media = globalThis.matchMedia(desktopQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function showForm(): boolean {
  return (
    typeof globalThis.matchMedia === "function" &&
    globalThis.matchMedia(desktopQuery).matches
  );
}

export function ContactDemo({
  children,
  label,
}: {
  children: ReactNode;
  label: string;
}): JSX.Element {
  const id = useId();
  const open = useSyncExternalStore(
    subscribe,
    showForm,
    // The browser can toggle the server-rendered disclosure before React attaches.
    () => getElementById(id)?.hasAttribute("open") ?? true,
  );

  return (
    <Details
      id={id}
      open={open}
      className="group min-w-0 max-md:rounded-xl max-md:border max-md:border-border max-md:bg-card max-md:shadow-xs [&_summary::-webkit-details-marker]:hidden"
    >
      <Summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-medium md:hidden">
        <Span className="flex items-center gap-2">
          <Globe className="size-4 shrink-0 text-primary" />
          {label}
        </Span>
        <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
      </Summary>
      {children}
    </Details>
  );
}
