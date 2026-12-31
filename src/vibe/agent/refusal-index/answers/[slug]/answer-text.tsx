/**
 * A saved answer, word for word. Markdown bold, headings and lists are
 * drawn, not shown as asterisks, hashes and dashes. A saved answer that stops early says so.
 */

import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { Strong } from "next-vibe/ui/components/strong";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

export function AnswerText({
  text,
  cut,
  className,
}: {
  text: string;
  cut: boolean;
  className?: string;
}): JSX.Element {
  const plain = text
    .replaceAll(/^#{1,6}\s+/gm, "")
    .replaceAll(/^([ \t]*)[-*]\s+/gm, "$1• ");
  const parts = plain.split("**");
  return (
    <Div
      className={cn(
        "whitespace-pre-line leading-relaxed text-foreground [overflow-wrap:anywhere]",
        className,
      )}
    >
      {parts.map((part, index) =>
        // The last marker of a cut answer has no partner.
        index % 2 === 1 && index < parts.length - 1 ? (
          <Strong key={index} className="font-semibold">
            {part}
          </Strong>
        ) : (
          <Span key={index}>{part}</Span>
        ),
      )}
      {cut && " […]"}
    </Div>
  );
}
