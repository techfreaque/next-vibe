import { type CountryLanguage, defaultLocale } from "../i18n/core/config";

export type EndpointHttpOptions = {
  readonly mount?: "root";
  readonly text?: {
    readonly contentType: string;
    readonly cacheControl: string;
  };
};

export function endpointHttpPath(
  endpoint: {
    readonly path: readonly string[];
    readonly http?: EndpointHttpOptions;
  },
  locale: string,
  resolveSegment: (segment: string) => string = (segment) => segment,
): string {
  const path = endpoint.path.map(resolveSegment).join("/");
  return endpoint.http?.mount === "root"
    ? `/${path}`
    : `/api/${locale}${path ? `/${path}` : ""}`;
}

export function endpointHttpLocale(
  http: EndpointHttpOptions | undefined,
  locale: CountryLanguage | undefined,
): CountryLanguage {
  return http?.mount === "root" ? defaultLocale : (locale ?? defaultLocale);
}
