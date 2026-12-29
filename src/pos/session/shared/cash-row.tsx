import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";

type Tone = "success" | "warning" | "danger";

export function CashRow({
  label,
  value,
  strong = false,
  tone,
  prominent = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
  tone?: Tone;
  prominent?: boolean;
}): JSX.Element {
  const toneClass =
    tone === "success"
      ? "text-success"
      : tone === "warning"
        ? "text-warning"
        : tone === "danger"
          ? "text-destructive"
          : "";
  return (
    <Div
      className={`flex items-center justify-between gap-3 px-4 py-3 text-sm ${strong ? "font-semibold" : ""}`}
    >
      <Span className={strong ? "" : "text-muted-foreground"}>{label}</Span>
      <Span
        className={`whitespace-nowrap text-right tabular-nums ${prominent ? "text-xl font-semibold" : ""} ${toneClass}`}
      >
        {value}
      </Span>
    </Div>
  );
}

export function varianceTone(variance: number): Tone {
  const cents = Math.round(Math.abs(variance) * 100);
  if (cents === 0) {
    return "success";
  }
  return cents <= 500 ? "warning" : "danger";
}
