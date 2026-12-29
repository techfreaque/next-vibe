"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import type { JSX } from "react";

export function NewsletterOverviewWidget(): JSX.Element {
  return <SenseDashboardWidget compactActions />;
}
