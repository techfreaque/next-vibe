"use client";

import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";

import { cn } from "../../unified-ui/_shared/cn";
import { Icon } from "../../unified-ui/widgets/form-fields/icon-field/icon-component";
import { appTileTone } from "../shell/app-tones";
import { isModuleCard } from "./actions";
import type { AppCard } from "./definition";

const sizes = {
  small: ["size-6 rounded", "size-3.5"],
  normal: ["size-11 rounded-lg", "size-6"],
  large: [
    "size-14 rounded-2xl sm:size-16 xl:size-20",
    "size-7 sm:size-8 xl:size-10",
  ],
} as const;

/** The coloured icon of an app, as on the start page. */
export function AppTile({
  app: { key, icon },
  size = "normal",
  tone = isModuleCard(key)
    ? "bg-muted text-muted-foreground"
    : appTileTone(key),
}: {
  app: Pick<AppCard, "key" | "icon">;
  size?: keyof typeof sizes;
  /** Colour classes of a site that groups its apps in another way. */
  tone?: string;
}): JSX.Element {
  const [box, glyph] = sizes[size];
  return (
    <Span className={cn("grid shrink-0 place-items-center", box, tone)}>
      <Icon icon={icon} className={glyph} />
    </Span>
  );
}
