import {
  type CountryLanguage,
  CountryLanguageValues,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import { usePathname } from "next-vibe/ui/hooks/use-pathname";
import { z } from "zod";

const routeLocaleSchema = z.enum(CountryLanguageValues);

/** A not-found page gets no params: its language stands in the address. */
export function useNotFoundLocale(): CountryLanguage {
  const pathname = usePathname();
  return (
    routeLocaleSchema.safeParse(pathname?.split("/")[1]).data ?? defaultLocale
  );
}
