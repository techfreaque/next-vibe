import type helpEndpoints from "../../help-tool/definition";
import type { JWTPublicPayloadType } from "../../identity/auth/types";
import type { EndpointLogger } from "../../logger/types";
import type { CountryLanguage } from "../i18n/core/config";
import { resolveEndpointAccessDenial } from "../permissions/denial-message";
import { permissionsRegistry } from "../permissions/registry";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
} from "../route/response.schema";
import { getEndpointModule } from "./catalog";
import { usesHostedModulePolicy } from "./hosted";
import { scopedTranslation } from "./i18n";

type PolicyResponse = Awaited<ReturnType<typeof loadClientModulePolicy>>;
let inFlight: Promise<PolicyResponse> | undefined;

async function loadClientModulePolicy(
  locale: CountryLanguage,
  logger: EndpointLogger,
  user: JWTPublicPayloadType,
): Promise<ResponseType<typeof helpEndpoints.GET.types.ResponseOutput>> {
  const [{ apiClient }, { default: endpoint }] = await Promise.all([
    import("../../unified-ui/hooks/store"),
    import("../../help-tool/definition"),
  ]);
  return apiClient.fetch(
    endpoint.GET,
    logger,
    user,
    endpoint.GET.requestSchema.parse({ modulePolicy: true }),
    undefined,
    locale,
  );
}

/** Local storage routes still consult the installation before running. */
export async function resolveClientModuleDenial(
  path: readonly string[],
  locale: CountryLanguage,
  logger: EndpointLogger,
  user: JWTPublicPayloadType,
): Promise<ErrorResponseType | undefined> {
  const moduleId = getEndpointModule(path);
  if (!moduleId || moduleId === "core" || usesHostedModulePolicy()) {
    return undefined;
  }
  inFlight ??= loadClientModulePolicy(locale, logger, user).finally(() => {
    inFlight = undefined;
  });
  const result = await inFlight;
  if (!result.success) {
    return result;
  }
  if (!result.data.disabledModules) {
    return fail({
      message: scopedTranslation.scopedT(locale).t("unavailable"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
  const denial = permissionsRegistry.checkInstallationModuleAccess(
    path,
    new Set(result.data.disabledModules),
  );
  return denial ? resolveEndpointAccessDenial(denial, locale) : undefined;
}
