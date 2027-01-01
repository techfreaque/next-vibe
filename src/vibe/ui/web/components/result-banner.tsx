import type * as React from "react";

import { cn } from "../../../unified-ui/_shared/cn";
import type { StyleType } from "../utils/style-type";

export type ResultBannerVariant = "success" | "danger" | "warning" | "info";

export type ResultBannerProps = {
  variant: ResultBannerVariant;
  icon?: React.ReactNode;
  title: string;
  message?: string;
  /** The title is the answer of the page: as large as its heading. */
  large?: boolean;
  children?: React.ReactNode;
} & StyleType;

const variantClasses: Record<ResultBannerVariant, string> = {
  success: "border-success/30 bg-success/10",
  danger: "border-destructive/30 bg-destructive/10",
  warning: "border-warning/30 bg-warning/10",
  info: "border-border bg-muted",
};

const titleClasses: Record<ResultBannerVariant, string> = {
  success: "text-success",
  danger: "text-destructive",
  warning: "text-warning",
  info: "text-foreground",
};

export function ResultBanner({
  variant,
  icon,
  title,
  message,
  large = false,
  children,
  className,
  style,
}: ResultBannerProps): React.JSX.Element {
  return (
    <div
      className={cn(
        "rounded-lg border p-4 flex items-start gap-3",
        variantClasses[variant],
        className,
      )}
      style={style}
    >
      {icon ? (
        <div className={cn("flex-shrink-0 mt-0.5", titleClasses[variant])}>
          {icon}
        </div>
      ) : null}
      <div className="flex flex-col gap-1 min-w-0">
        <span
          className={cn(
            large ? "text-3xl font-bold" : "text-sm font-medium",
            titleClasses[variant],
          )}
        >
          {title}
        </span>
        {message ? (
          <span
            className={cn(
              large
                ? "text-base text-foreground"
                : ["text-xs", titleClasses[variant]],
            )}
          >
            {message}
          </span>
        ) : null}
        {children ? (
          <div className="flex flex-wrap gap-2 mt-1.5 [&_button]:max-w-full [&_button]:min-h-fit [&_button]:py-1.5 [&_button]:whitespace-normal">
            {children}
          </div>
        ) : null}
      </div>
    </div>
  );
}
ResultBanner.displayName = "ResultBanner";
