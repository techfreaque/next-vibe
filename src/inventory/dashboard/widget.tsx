"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import type { JSX } from "react";

export default function InventoryDashboardWidget(): JSX.Element {
  return <SenseDashboardWidget compactActions compactSecondaryActions={2} />;
}
