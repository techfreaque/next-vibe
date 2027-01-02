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
      menus={app.menus}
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
  task,
  note,
  end,
  className,
  children,
}: {
  icon: ReactNode;
  name: string;
  menus?: readonly string[];
  /** What the visitor opened it for, in the words of the note. */
  task?: string;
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
      <Div className="flex min-h-12 flex-wrap items-center gap-x-5 border-b border-border bg-muted px-4 py-2 text-sm lg:flex-nowrap">
        <Span className="inline-flex shrink-0 items-center gap-2.5 text-base font-semibold">
          {icon}
          {name}
        </Span>
        {task && (
          <Span className="hidden min-w-0 truncate text-sm text-muted-foreground lg:block">
            {task}
          </Span>
        )}
        {/* A menu without room drops out whole, it is never cut in half. */}
        <Div className="hidden h-5 min-w-0 flex-1 flex-wrap gap-x-5 overflow-hidden whitespace-nowrap text-muted-foreground lg:flex">
          {menus.length > 1 &&
            menus.map((menu) => <Span key={menu}>{menu}</Span>)}
        </Div>
        <Span className="ml-auto shrink-0 text-xs text-muted-foreground">
          {note}
        </Span>
        {end}
      </Div>
      {children}
    </Div>
  );
}
