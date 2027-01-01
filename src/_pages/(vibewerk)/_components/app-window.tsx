import { AppTile } from "next-vibe/help-tool/apps/tile";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";

import type { SiteApp } from "./site-app";

/** The frame around a screen of the product: the app's icon, name and menus. */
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
      menus={app.menus.map(({ label }) => label)}
      className={className}
    >
      {children}
    </Window>
  );
}

export function Window({
  icon,
  name,
  menus = [],
  note,
  className,
  children,
}: {
  icon: ReactNode;
  name: string;
  menus?: readonly string[];
  note: string;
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
      <Div className="flex h-12 items-center gap-5 border-b border-border bg-muted px-4 text-sm">
        <Span className="inline-flex min-w-0 items-center gap-2.5 text-base font-semibold lg:shrink-0">
          {icon}
          <Span className="truncate">{name}</Span>
        </Span>
        <Div className="hidden min-w-0 gap-5 overflow-hidden whitespace-nowrap text-muted-foreground lg:flex">
          {menus.length > 1 &&
            menus.map((menu) => <Span key={menu}>{menu}</Span>)}
        </Div>
        <Span className="ml-auto shrink-0 text-xs text-muted-foreground">
          {note}
        </Span>
      </Div>
      {children}
    </Div>
  );
}
