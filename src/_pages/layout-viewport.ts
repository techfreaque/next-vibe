import type { Viewport } from "next";

import { SITE } from "@/generated/site/pages";

export const rootViewport: Viewport = {
  themeColor: SITE.color,
  width: "device-width",
  initialScale: 1,
};
