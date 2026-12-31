import type { ReactNode } from "react";

/**
 * Leaves out what speaks for the public offer (slogan, reward for feedback) on
 * an installation without a website. Mails render on the server, past the
 * provider of `useWebsiteOn`.
 */
export async function EmailWebsiteOnly({
  children,
}: {
  children: ReactNode;
}): Promise<ReactNode> {
  const { isWebsiteOn } =
    await import("next-vibe/core/installation-modules/store.server");
  return (await isWebsiteOn()) ? children : null;
}
