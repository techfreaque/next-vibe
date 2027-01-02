import { AppTile } from "next-vibe/help-tool/apps/tile";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";

import type { SiteApp } from "./site-app";

/** The frame around a screen of the product: the app's icon and name. */
export function AppWindow({
  app,
  note,
  className,
  children,
}: {
  app: SiteApp;
  /** Says that the records inside are invented. */
  note: string;
  className?: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <Window
      icon={<AppTile app={app} size="small" />}
      name={app.name}
      note={note}
      className={className}
    >
      {children}
    </Window>
  );
}

export function Window({
  icon,
  name,
  note,
  end,
  className,
  children,
}: {
  icon: ReactNode;
  name: string;
  note: string;
  /** Stands at the right end of the bar, for example what closes the window. */
  end?: ReactNode;
  className?: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <Div
      className={cn(
        "min-w-0 overflow-hidden rounded-xl border border-border bg-background text-foreground shadow-[0_32px_64px_-32px_rgb(0_0_0/0.35)]",
        className,
      )}
    >
      <Div className="flex min-h-12 items-center gap-x-3 sm:gap-x-5 border-b border-border bg-muted px-4 py-2">
        <Span className="inline-flex shrink-0 items-center gap-2.5 text-base font-semibold">
          {icon}
          {name}
        </Span>
        <Span className="ml-auto min-w-0 text-right text-xs leading-tight text-balance text-muted-foreground">
          {note}
        </Span>
        {end}
      </Div>
      {children}
    </Div>
  );
}
