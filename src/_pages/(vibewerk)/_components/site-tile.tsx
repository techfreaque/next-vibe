import { AppTile } from "next-vibe/help-tool/apps/tile";
import type { ComponentProps, JSX } from "react";

import { appTone, type SiteApp } from "./site-app";

/** The icon of an app in the colour of its job. */
export function SiteTile({
  app,
  size,
}: {
  app: SiteApp;
  size?: ComponentProps<typeof AppTile>["size"];
}): JSX.Element {
  return <AppTile app={app} size={size} tone={appTone(app.key)} />;
}
