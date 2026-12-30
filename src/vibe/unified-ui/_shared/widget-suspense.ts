"use client";

import { createContext } from "react";

/** Tool templates cover the root widget. Approval panels cover every detail. */
export const RootWidgetSuspenseContext = createContext<boolean | "all">(false);
