import type { JSX } from "react";

import { Cta } from "../../story/_shared/marketing";

export function ModelPlanChatCta({
  href,
  label,
}: {
  href: string;
  label: string;
}): JSX.Element {
  return <Cta href={href} label={label} />;
}
