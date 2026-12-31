"use client";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetForm,
  useWidgetLocale,
} from "next-vibe/unified-ui/_shared/use-widget-context";

import type definition from "../definition";
import { calculatePasswordStrength } from "./calculate-password-strength";
import { scopedTranslation } from "./i18n";

/**
 * Displays a visual indicator of password strength.
 */
export function PasswordStrengthIndicator(): React.JSX.Element | null {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const form = useWidgetForm<typeof definition.POST>();
  // Watch password value for strength indicator
  const password = form.watch("password") || "";

  if (!password) {
    return null;
  }

  // Use shared logic for strength calculation
  const { level, widthPercentage, missing } =
    calculatePasswordStrength(password);

  // Get colors based on level
  const colorClass =
    level === "weak"
      ? "bg-destructive"
      : level === "fair"
        ? "bg-orange-500"
        : level === "good"
          ? "bg-warning"
          : "bg-success";

  const textColorClass =
    level === "weak"
      ? "text-destructive"
      : level === "fair"
        ? "text-orange-500"
        : level === "good"
          ? "text-warning"
          : "text-success";

  const levelKey =
    level === "weak"
      ? "passwordStrength.weak"
      : level === "fair"
        ? "passwordStrength.fair"
        : level === "good"
          ? "passwordStrength.good"
          : "passwordStrength.strong";

  const labelText = t(levelKey);

  return (
    <Div className="flex flex-col gap-2">
      <Div className="flex justify-between items-center text-sm">
        <Span className="font-medium">{t("passwordStrength.label")}</Span>
        <Span className={cn("font-semibold", textColorClass)}>{labelText}</Span>
      </Div>
      <Div className="h-2 w-full bg-muted rounded-full overflow-hidden">
        <Div style={{ width: `${widthPercentage}%`, height: "100%" }}>
          <Div
            className={cn(
              "h-full w-full transition-all duration-300",
              colorClass,
            )}
          />
        </Div>
      </Div>
      {level !== "strong" && (
        <Div className="flex flex-col gap-1 text-sm mt-1 text-muted-foreground">
          {missing.minLength && (
            <Div className="flex items-center gap-2">
              <Span className="text-destructive">
                {t("passwordStrength.requirement.minLength.icon")}
              </Span>
              <Span>{t("passwordStrength.requirement.minLength.text")}</Span>
            </Div>
          )}
          {missing.uppercase && (
            <Div className="flex items-center gap-2">
              <Span className="text-destructive">
                {t("passwordStrength.requirement.uppercase.icon")}
              </Span>
              <Span>{t("passwordStrength.requirement.uppercase.text")}</Span>
            </Div>
          )}
          {missing.lowercase && (
            <Div className="flex items-center gap-2">
              <Span className="text-destructive">
                {t("passwordStrength.requirement.lowercase.icon")}
              </Span>
              <Span>{t("passwordStrength.requirement.lowercase.text")}</Span>
            </Div>
          )}
          {missing.number && (
            <Div className="flex items-center gap-2">
              <Span className="text-destructive">
                {t("passwordStrength.requirement.number.icon")}
              </Span>
              <Span>{t("passwordStrength.requirement.number.text")}</Span>
            </Div>
          )}
          {missing.special && (
            <Div className="flex items-center gap-2">
              <Span className="text-warning">
                {t("passwordStrength.requirement.special.icon")}
              </Span>
              <Span>{t("passwordStrength.requirement.special.text")}</Span>
            </Div>
          )}
        </Div>
      )}
    </Div>
  );
}

PasswordStrengthIndicator.displayName = "PasswordStrengthIndicator";

export default PasswordStrengthIndicator;
