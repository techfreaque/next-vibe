import type { JSX } from "react";

import { coreClientEnv as envClient } from "../../../../core/env-client";
import { ImageLogo } from "./ImageLogo";

/* *
 * FreedomGPT Logo for Web
 */

export function FreedomGptLogo({
  className,
}: {
  className?: string;
}): JSX.Element {
  return (
    <ImageLogo
      src={`${envClient.NEXT_PUBLIC_APP_URL}/images/providers/freedomgpt-logo.png`}
      // oxlint-disable-next-line i18n/no-literal-string
      alt="FreedomGPT"
      className={className}
    />
  );
}
