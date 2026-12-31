"use client";

import { Div } from "next-vibe/ui/components/div";
import type { JSX, ReactNode } from "react";

/** The one box of the overview: a quiet title, then what it is about. */
export function AccountCard({
  title,
  children,
}: {
  title: ReactNode;
  children: ReactNode;
}): JSX.Element {
  return (
    <Div className="flex min-w-0 flex-col gap-5 rounded-xl border bg-card p-5 sm:p-7">
      {title}
      {children}
    </Div>
  );
}
