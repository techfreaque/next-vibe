import * as React from "react";

import { cn } from "../../../unified-ui/_shared/cn";
import {
  stripPageChrome,
  toolPageTokens,
  useToolPageFrame,
  useToolPageNested,
} from "../../../unified-ui/templates/control-panel/context";
import type { StyleType } from "../utils/style-type";

export type WidgetShellPadding = "none" | "sm" | "md";

/**
 * `scroll` (default `true`): enables `overflow-y-auto` so the widget scrolls
 * within the available viewport height.  Set to `false` for widgets that manage
 * their own height (e.g. ai-stream chat which fills the viewport).
 */
export type WidgetShellProps = {
  children?: React.ReactNode;
  layout?: "compact" | "page";
  padding?: WidgetShellPadding;
  scroll?: boolean;
} & StyleType;

const paddingClasses: Record<WidgetShellPadding, string> = {
  none: "",
  sm: "p-2",
  md: "p-4",
};

declare global {
  var __vibeWidgetShellNestedContext: React.Context<boolean> | undefined;
}

/** Set inside a WidgetShell, so only the outermost one follows the page frame. */
const WidgetShellNestedContext = (globalThis.__vibeWidgetShellNestedContext ??=
  React.createContext(false));

export function WidgetShell({
  children,
  className,
  style,
  layout = "compact",
  padding = "md",
  scroll = true,
}: WidgetShellProps): React.JSX.Element {
  const frame = useToolPageFrame();
  const nested = useToolPageNested();
  const insideShell = React.useContext(WidgetShellNestedContext);
  if ((frame || nested) && !insideShell) {
    // The outermost shell of a widget inside a /tools page: the frame owns
    // padding and width (one scale for every tool), so the shell only
    // stacks its sections, whatever layout or padding it asked for.
    return (
      <WidgetShellNestedContext.Provider value>
        <div
          className={cn(
            "@container flex w-full min-w-0 flex-col",
            toolPageTokens.gap,
            scroll && !nested ? "flex-1 min-h-0 overflow-y-auto" : "",
            stripPageChrome(className),
          )}
          style={style}
          data-tool-page-content=""
        >
          {children}
        </div>
      </WidgetShellNestedContext.Provider>
    );
  }
  return (
    <WidgetShellNestedContext.Provider value>
      <div
        className={cn(
          "@container flex flex-col gap-4",
          scroll ? "flex-1 min-h-0 overflow-y-auto" : "",
          layout === "page" && "w-full min-w-0",
          layout === "compact" && paddingClasses[padding],
          className,
        )}
        style={style}
      >
        {layout === "page" ? (
          <div className="mx-auto flex w-full min-w-0 max-w-[1280px] flex-col gap-5 px-4 pb-8 pt-5 @md:px-6 @xl:px-8 @xl:pt-6">
            {children}
          </div>
        ) : (
          children
        )}
      </div>
    </WidgetShellNestedContext.Provider>
  );
}
WidgetShell.displayName = "WidgetShell";
