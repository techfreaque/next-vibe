import { View } from "react-native";

import { cn } from "../../../unified-ui/_shared/cn";
import type { ResultBannerProps } from "../../web/components/result-banner";
import { styledNative } from "../utils/style-converter";
import { Text } from "./text";

export type {
  ResultBannerProps,
  ResultBannerVariant,
} from "../../web/components/result-banner";

const StyledView = styledNative(View);

const variantClasses: Record<string, string> = {
  success: "border-success/30 bg-success/10",
  danger: "border-destructive/30 bg-destructive/10",
  warning: "border-warning/30 bg-warning/10",
  info: "border-border bg-muted",
};

const titleClasses: Record<string, string> = {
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
}: ResultBannerProps): React.JSX.Element {
  return (
    <StyledView
      className={cn(
        "rounded-lg border p-4 flex-row items-start gap-3",
        variantClasses[variant],
        className,
      )}
    >
      {icon ? <StyledView className="mt-0.5">{icon}</StyledView> : null}
      <StyledView className="flex-1 gap-1">
        <Text
          className={cn(
            large ? "text-3xl font-bold" : "text-sm font-medium",
            titleClasses[variant],
          )}
        >
          {title}
        </Text>
        {message ? (
          <Text
            className={cn(
              large
                ? "text-base text-foreground"
                : ["text-xs", titleClasses[variant]],
            )}
          >
            {message}
          </Text>
        ) : null}
        {children ? (
          <StyledView className="flex-row flex-wrap gap-2 mt-1.5">
            {children}
          </StyledView>
        ) : null}
      </StyledView>
    </StyledView>
  );
}
ResultBanner.displayName = "ResultBanner";
