"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import type { JSX } from "react";

export default function PosDashboardWidget(): JSX.Element {
  return <SenseDashboardWidget compactActions compactSecondaryActions={0} />;
}
