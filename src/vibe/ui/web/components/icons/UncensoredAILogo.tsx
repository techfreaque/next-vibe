import type { JSX } from "react";

import { coreClientEnv as envClient } from "../../../../core/env-client";
import { ImageLogo } from "./ImageLogo";

/**
 * Uncensored AI Logo for Web
 */

export function UncensoredAILogo({
  className,
}: {
  className?: string;
}): JSX.Element {
  return (
    <ImageLogo
      src={`${envClient.NEXT_PUBLIC_APP_URL}/images/providers/uncensored.ai.png`}
      // oxlint-disable-next-line i18n/no-literal-string
      alt="Uncensored AI"
      className={className}
    />
  );
}
