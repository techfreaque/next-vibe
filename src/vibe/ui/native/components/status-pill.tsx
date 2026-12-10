import { View } from "react-native";

import { cn } from "../../../unified-ui/_shared/cn";
import type {
  StatusPillProps,
  StatusPillVariant,
} from "../../web/components/status-pill";
import { styledNative } from "../utils/style-converter";
import { Text } from "./text";

export type {
  StatusPillProps,
  StatusPillVariant,
} from "../../web/components/status-pill";

const StyledView = styledNative(View);

const variantClasses: Record<StatusPillVariant, string> = {
  default: "bg-primary/10",
  success: "bg-success/10",
  warning: "bg-warning/10",
  danger: "bg-destructive/10",
  info: "bg-info/10",
  muted: "bg-muted",
  cancelled: "border border-dashed border-border",
};

const textClasses: Record<StatusPillVariant, string> = {
  default: "text-primary",
  success: "text-success",
  warning: "text-warning",
  danger: "text-destructive",
  info: "text-info",
  muted: "text-foreground/75",
  cancelled: "text-muted-foreground line-through",
};

export function StatusPill({
  status,
  variant = "default",
  label,
  className,
}: StatusPillProps): React.JSX.Element {
  return (
    <StyledView
      className={cn(
        "rounded-full px-2 py-0.5",
        variantClasses[variant],
        className,
      )}
    >
      <Text className={cn("text-xs font-medium", textClasses[variant])}>
        {label ?? status}
      </Text>
    </StyledView>
  );
}
StatusPill.displayName = "StatusPill";
