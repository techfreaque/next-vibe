import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { permanentRedirect } from "next-vibe/ui/lib/redirect";
import type { JSX } from "react";

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

/** The overview is gone. Its address leads home, the pages below it stay. */
export async function tanstackLoader({ params }: Props): Promise<never> {
  const { locale } = await params;
  permanentRedirect(`/${locale}`);
}

export function TanstackPage(): JSX.Element | null {
  return null;
}

export default async function IndustriesPage({
  params,
}: Props): Promise<never> {
  return tanstackLoader({ params });
}
