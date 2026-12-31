"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { P } from "next-vibe/ui/components/typography";
import type { JSX, ReactNode } from "react";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import type { SenseLink, SenseResult } from "../../views/contracts/schema";

export type Result<TKind extends SenseResult["kind"]> = Extract<
  SenseResult,
  { kind: TKind }
>;

export interface DisplayProps<TKind extends SenseResult["kind"]> {
  result: Result<TKind>;
  heading: string;
  alert: boolean;
  locale: CountryLanguage;
  /** Missing where nothing can be opened (CLI, printed answers). */
  onOpen?: (link: SenseLink) => void;
}

export function Section({
  heading,
  count,
  note,
  link,
  onOpen,
  children,
}: {
  heading: string;
  count?: string;
  note?: string;
  link?: SenseLink;
  onOpen?: (link: SenseLink) => void;
  children: ReactNode;
}): JSX.Element {
  return (
    <SectionGroup
      title={heading}
      wrapTitle
      subtitle={[count, note].filter(Boolean).join(" · ") || undefined}
      className="h-full min-w-0 overflow-hidden"
    >
      {children}
      {link?.label && onOpen && (
        <Div className="mt-auto flex border-t px-4 py-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-auto min-h-9 whitespace-normal text-start"
            onClick={() => onOpen(link)}
          >
            {link.label}
          </Button>
        </Div>
      )}
    </SectionGroup>
  );
}

/** The section already draws the frame. */
export const ROW = "rounded-none border-0";

export function Note({ children }: { children: ReactNode }): JSX.Element {
  return (
    <P className="px-4 py-2 text-center text-sm text-muted-foreground">
      {children}
    </P>
  );
}

export function opener(
  link: SenseLink | undefined,
  onOpen: ((link: SenseLink) => void) | undefined,
): (() => void) | undefined {
  return link && onOpen ? (): void => onOpen(link) : undefined;
}
