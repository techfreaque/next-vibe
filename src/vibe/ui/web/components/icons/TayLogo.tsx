import type { JSX } from "react";

import { coreClientEnv as envClient } from "../../../../core/env-client";
import { ImageLogo } from "./ImageLogo";

/**
 * Tay Logo for Web
 */

export function TayLogo({ className }: { className?: string }): JSX.Element {
  return (
    <ImageLogo
      src={`${envClient.NEXT_PUBLIC_APP_URL}/images/providers/tay.webp`}
      // oxlint-disable-next-line i18n/no-literal-string
      alt="Tay"
      className={className}
    />
  );
}
