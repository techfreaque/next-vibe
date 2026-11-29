/**
 * Building blocks of the installer window: step rail, task rows, live log,
 * choice cards and notices. next-vibe-ui primitives only.
 */

import { Button } from "next-vibe/ui/components/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "next-vibe/ui/components/collapsible";
import type { DivRefObject } from "next-vibe/ui/components/div";
import { Div } from "next-vibe/ui/components/div";
import { AlertCircle } from "next-vibe/ui/components/icons/AlertCircle";
import { Check } from "next-vibe/ui/components/icons/Check";
import { CheckCircle } from "next-vibe/ui/components/icons/CheckCircle";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { Circle } from "next-vibe/ui/components/icons/Circle";
import { Copy } from "next-vibe/ui/components/icons/Copy";
import { Info } from "next-vibe/ui/components/icons/Info";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { XCircle } from "next-vibe/ui/components/icons/XCircle";
import { Span } from "next-vibe/ui/components/span";
import { H1, P } from "next-vibe/ui/components/typography";
import { copyToClipboard } from "next-vibe/ui/lib/clipboard";
import type { IconComponent } from "next-vibe/ui/lib/helper";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";

import type { InstallerT } from "../i18n";
import type { LogLine, StepStatus } from "../protocol";
import { rendererLogger } from "./bridge";

export type ScreenId =
  | "welcome"
  | "folder"
  | "tools"
  | "source"
  | "configure"
  | "launch"
  | "finish";

export const SCREENS: ScreenId[] = [
  "welcome",
  "folder",
  "tools",
  "source",
  "configure",
  "launch",
  "finish",
];

export function StepRail({
  current,
  t,
}: {
  current: ScreenId;
  t: InstallerT;
}): JSX.Element {
  const currentIndex = SCREENS.indexOf(current);
  return (
    <Div className="flex flex-col gap-1">
      {SCREENS.map((screen, index) => {
        const isLast = currentIndex === SCREENS.length - 1;
        const isDone =
          index < currentIndex || (isLast && index === currentIndex);
        const isCurrent = index === currentIndex;
        return (
          <Div
            key={screen}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
              isCurrent && "bg-primary/10 font-semibold text-foreground",
              !isCurrent && "text-muted-foreground",
            )}
          >
            <Span
              className={cn(
                "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                isDone && "border-primary bg-primary text-primary-foreground",
                isCurrent && !isDone && "border-primary text-primary",
                !isDone && !isCurrent && "border-border",
              )}
            >
              {isDone ? <Check className="h-3.5 w-3.5" /> : index + 1}
            </Span>
            <Span>{t(`rail.steps.${screen}`)}</Span>
          </Div>
        );
      })}
    </Div>
  );
}

export function ScreenShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}): JSX.Element {
  return (
    <Div className="flex h-full min-h-0 flex-col">
      <Div className="min-h-0 flex-1 overflow-y-auto px-10 pb-12 pt-10 [scrollbar-gutter:stable]">
        <Div className="mx-auto flex max-w-2xl flex-col gap-6">
          <Div className="flex flex-col gap-2">
            <H1 className="text-3xl font-bold tracking-tight lg:text-3xl">
              {title}
            </H1>
            <P className="text-base text-muted-foreground [&:not(:first-child)]:mt-0">
              {subtitle}
            </P>
          </Div>
          {children}
        </Div>
      </Div>
      <Div className="border-t border-border bg-background/80 px-10 py-4">
        <Div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
          {footer}
        </Div>
      </Div>
    </Div>
  );
}

const STATUS_ICON: Record<StepStatus, IconComponent> = {
  pending: Circle,
  in_progress: Loader2,
  done: CheckCircle,
  error: XCircle,
  skipped: Circle,
};

/** "1:23" since the flag turned true, ticking every second. */
function useElapsed(active: boolean): string | undefined {
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!active) {
      return undefined;
    }
    const begin = Date.now();
    const timer = setInterval(() => {
      setStartedAt((previous) => previous ?? begin);
      setNow(Date.now());
    }, 1000);
    return (): void => {
      clearInterval(timer);
      setStartedAt(null);
    };
  }, [active]);
  if (!active || startedAt === null) {
    return undefined;
  }
  const seconds = Math.max(0, Math.floor((now - startedAt) / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function TaskRow({
  title,
  body,
  status,
  detail,
  progress,
  t,
}: {
  title: string;
  body: string;
  status: StepStatus;
  /** Shown once done (e.g. a version). */
  detail?: string;
  /** Shown while working (e.g. "42%"). */
  progress?: string;
  t: InstallerT;
}): JSX.Element {
  const elapsed = useElapsed(status === "in_progress");
  const Icon = STATUS_ICON[status];
  const label: Record<StepStatus, string> = {
    pending: t("common.pending"),
    in_progress: t("common.working"),
    done: t("common.done"),
    error: t("common.failed"),
    skipped: t("common.skipped"),
  };
  return (
    <Div
      className={cn(
        "flex items-center gap-4 rounded-xl border bg-card px-4 py-3 transition-colors",
        status === "in_progress" && "border-primary/50 bg-primary/5",
        status === "error" && "border-destructive/50 bg-destructive/5",
        status !== "in_progress" && status !== "error" && "border-border",
      )}
    >
      <Icon
        className={cn(
          "h-5 w-5 shrink-0",
          status === "in_progress" && "animate-spin text-primary",
          status === "done" && "text-success",
          status === "error" && "text-destructive",
          (status === "pending" || status === "skipped") &&
            "text-muted-foreground/50",
        )}
      />
      <Div className="flex min-w-0 flex-1 flex-col">
        <Span className="text-sm font-semibold">{title}</Span>
        {body && (
          <Span className="truncate text-sm text-muted-foreground">{body}</Span>
        )}
      </Div>
      <Span
        className={cn(
          "shrink-0 text-xs",
          status === "done" ? "text-muted-foreground" : "font-medium",
          status === "error" && "text-destructive",
          status === "in_progress" && "text-primary",
        )}
      >
        {status === "done" && detail
          ? detail
          : status === "in_progress" && progress
            ? progress
            : status === "in_progress" && elapsed
              ? elapsed
              : label[status]}
      </Span>
    </Div>
  );
}

const UNIT_TO_MB: Record<string, number> = {
  bytes: 1 / (1024 * 1024),
  KiB: 1 / 1024,
  MiB: 1,
  GiB: 1024,
};

export interface TransferInfo {
  receivedMb: number;
  totalMb: number;
  percent: number;
  speedMb: number;
  minutesLeft?: number;
}

/**
 * git "Receiving objects: 45% (n/m), 512.00 MiB | 10.50 MiB/s" as MB
 * received, speed and a rough time left (total estimated from the percent).
 */
export function latestTransfer(
  lines: LogLine[],
  expectedMb: number,
): TransferInfo | undefined {
  for (
    let index = lines.length - 1;
    index >= Math.max(0, lines.length - 12);
    index--
  ) {
    const match =
      /Receiving objects:\s+\d{1,3}%.*?,\s*([\d.]+)\s*(bytes|KiB|MiB|GiB)(?:\s*\|\s*([\d.]+)\s*(bytes|KiB|MiB|GiB)\/s)?/.exec(
        lines[index]?.text ?? "",
      );
    if (match) {
      const received = Number(match[1]) * (UNIT_TO_MB[match[2] ?? "MiB"] ?? 1);
      const speed = match[3]
        ? Number(match[3]) * (UNIT_TO_MB[match[4] ?? "MiB"] ?? 1)
        : 0;
      const total = Math.max(expectedMb, received);
      const info: TransferInfo = {
        receivedMb: Math.round(received),
        totalMb: Math.round(total),
        percent: Math.min(99, Math.round((received / total) * 100)),
        speedMb: Math.round(speed * 10) / 10,
      };
      if (speed > 0.05) {
        info.minutesLeft = Math.max(
          1,
          Math.ceil((total - received) / speed / 60),
        );
      }
      return info;
    }
  }
  return undefined;
}

export function LogPanel({
  lines,
  t,
  defaultOpen = false,
}: {
  lines: LogLine[];
  t: InstallerT;
  defaultOpen?: boolean;
}): JSX.Element {
  const [open, setOpen] = useState(defaultOpen);
  const endRef = useRef<DivRefObject>(null);
  const lineCount = lines.length;
  useEffect(() => {
    if (open && lineCount > 0) {
      endRef.current?.scrollIntoView({ block: "nearest" });
    }
  }, [lineCount, open]);
  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <Div className="flex items-center gap-3">
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="sm" className="gap-1.5 px-2">
            <ChevronDown
              className={cn(
                "h-4 w-4 transition-transform",
                open && "rotate-180",
              )}
            />
            {open ? t("common.hideDetails") : t("common.showDetails")}
          </Button>
        </CollapsibleTrigger>
      </Div>
      <CollapsibleContent>
        <Div className="selectable mt-2 max-h-56 overflow-y-auto rounded-lg border border-border bg-muted/40 p-3 font-mono text-xs leading-relaxed">
          {lines.length === 0 && (
            <Span className="text-muted-foreground">
              {t("common.noOutput")}
            </Span>
          )}
          {lines.map((line, index) => (
            <Div
              // oxlint-disable-next-line react/no-array-index-key -- append-only log
              key={index}
              className={cn(
                "whitespace-pre-wrap break-all",
                line.isError ? "text-muted-foreground" : "text-foreground",
              )}
            >
              {line.text || " "}
            </Div>
          ))}
          <Div ref={endRef} />
        </Div>
      </CollapsibleContent>
    </Collapsible>
  );
}

export function ChoiceCard({
  selected,
  onSelect,
  icon: Icon,
  title,
  body,
  badge,
  disabled,
  children,
}: {
  selected: boolean;
  onSelect: () => void;
  icon: IconComponent;
  title: string;
  body: string;
  badge?: string;
  disabled?: boolean;
  children?: ReactNode;
}): JSX.Element {
  return (
    <Div
      className={cn(
        "flex flex-col rounded-xl border bg-card transition-colors",
        selected
          ? "border-primary ring-1 ring-primary"
          : "border-border hover:border-primary/40",
        disabled && "opacity-60",
      )}
    >
      <Button
        variant="ghost"
        size="unset"
        disabled={disabled}
        onClick={onSelect}
        className="h-auto w-full items-start justify-start gap-3 whitespace-normal rounded-xl p-4 text-left font-normal hover:bg-transparent disabled:opacity-100"
      >
        <Div
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
            selected
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground",
          )}
        >
          <Icon className="h-4.5 w-4.5" />
        </Div>
        <Div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <Div className="flex items-center gap-2">
            <Span className="text-sm font-semibold">{title}</Span>
            {badge && (
              <Span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                {badge}
              </Span>
            )}
          </Div>
          <Span className="text-sm text-muted-foreground">{body}</Span>
        </Div>
        <Span
          className={cn(
            "mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
            selected ? "border-primary" : "border-muted-foreground/40",
          )}
        >
          {selected && <Span className="h-2 w-2 rounded-full bg-primary" />}
        </Span>
      </Button>
      {selected && children && <Div className="px-4 pb-4">{children}</Div>}
    </Div>
  );
}

export function Notice({
  tone,
  title,
  children,
}: {
  tone: "info" | "success" | "error";
  title?: string;
  children?: ReactNode;
}): JSX.Element {
  const Icon =
    tone === "error" ? AlertCircle : tone === "success" ? CheckCircle : Info;
  return (
    <Div
      className={cn(
        "flex gap-3 rounded-xl border px-4 py-3 text-sm",
        tone === "error" && "border-destructive/40 bg-destructive/5",
        tone === "success" && "border-success/40 bg-success/5",
        tone === "info" && "border-border bg-muted/40",
      )}
    >
      <Icon
        className={cn(
          "mt-0.5 h-4 w-4 shrink-0",
          tone === "error" && "text-destructive",
          tone === "success" && "text-success",
          tone === "info" && "text-muted-foreground",
        )}
      />
      <Div className="flex min-w-0 flex-1 flex-col gap-1">
        {title && <Span className="font-semibold">{title}</Span>}
        {children}
      </Div>
    </Div>
  );
}

/** Clipboard write; the Electron renderer grants it without a prompt. */
export function copyText(text: string): Promise<boolean> {
  return copyToClipboard(text, rendererLogger);
}

export function CopyField({
  value,
  t,
}: {
  value: string;
  t: InstallerT;
}): JSX.Element {
  const [copied, setCopied] = useState(false);
  return (
    <Div className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2">
      <Span className="selectable min-w-0 flex-1 break-all font-mono text-xs">
        {value}
      </Span>
      <Button
        variant="ghost"
        size="xs"
        className="gap-1"
        onClick={async () => {
          setCopied(await copyText(value));
        }}
      >
        {copied ? (
          <Check className="h-3.5 w-3.5" />
        ) : (
          <Copy className="h-3.5 w-3.5" />
        )}
        {copied ? t("common.copied") : t("common.copy")}
      </Button>
    </Div>
  );
}

/** Error notice with the script's recovery hint. */
export function ErrorNotice({
  error,
  hint,
  t,
}: {
  error: string;
  hint: string;
  t: InstallerT;
}): JSX.Element {
  return (
    <Notice tone="error" title={error || t("errors.generic")}>
      {hint && (
        <Div className="flex flex-col gap-1.5">
          <Span className="text-muted-foreground">{t("common.whatNow")}</Span>
          <CopyField value={hint} t={t} />
        </Div>
      )}
    </Notice>
  );
}
