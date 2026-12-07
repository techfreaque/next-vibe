import { ErrorBoundary } from "next-vibe/ui/components/error-boundary";
import type { JSX } from "react";

import type { WidgetErrorBoundaryProps } from "../../_shared/react-types";

export function WidgetErrorBoundary(
  props: WidgetErrorBoundaryProps,
): JSX.Element {
  return <ErrorBoundary {...props} />;
}
