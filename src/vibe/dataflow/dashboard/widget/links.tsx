"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";

import { Icon } from "../../../unified-ui/widgets/form-fields/icon-field/icon-component";
import type { DashboardLink } from "../schema";

/** The pages behind a dashboard: a row of buttons, or cards under group names. */
export function DashboardLinks({
  links,
  onOpen,
}: {
  links: readonly DashboardLink[];
  onOpen: (link: DashboardLink) => void;
}): JSX.Element {
  const groups = Map.groupBy(links, ({ group }) => group ?? "");
  return (
    <>
      {[...groups].map(([group, pages]) =>
        group ? (
          <Div key={group} className="flex min-w-0 flex-col gap-2">
            <Span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {group}
            </Span>
            <Div className="grid grid-cols-2 gap-2 @2xl:grid-cols-3 @4xl:grid-cols-4">
              {pages.map((link) => (
                <Button
                  key={link.tool}
                  type="button"
                  variant="outline"
                  className="flex h-auto flex-col items-start gap-1 whitespace-normal px-4 py-3 text-left"
                  onClick={() => onOpen(link)}
                >
                  {link.icon && (
                    <Icon
                      icon={link.icon}
                      className="h-5 w-5 text-muted-foreground"
                    />
                  )}
                  <Span className="text-sm font-medium">{link.label}</Span>
                </Button>
              ))}
            </Div>
          </Div>
        ) : (
          <Div key={group} className="flex flex-wrap gap-2">
            {pages.map((link) => (
              <Button
                key={link.tool}
                type="button"
                size="sm"
                variant="outline"
                onClick={() => onOpen(link)}
              >
                {link.label}
              </Button>
            ))}
          </Div>
        ),
      )}
    </>
  );
}
