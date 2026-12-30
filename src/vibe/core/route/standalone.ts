/**
 * `endpointsHandler` for a standalone package. The person who started the
 * package is the only user, on their own machine: no session, database,
 * credits or HTTP. The package build puts this module in the place of
 * `core/route/multi`, so a route file works in both without a change.
 */

import { z } from "zod";

import type { CreateApiEndpointAny } from "../definition/endpoint-base";
import { Methods } from "../definition/enums";
import { scopedTranslation as sharedTranslation } from "../i18n/shared";
import { parseError } from "../utils/parse-error";
import type { GenericHandlerBase, MethodHandlerConfig } from "./handler";
import { ErrorResponseTypes, fail } from "./response.schema";

type StandaloneConfig = {
  endpoint: Partial<Record<Methods, CreateApiEndpointAny>>;
} & Partial<Record<Methods, MethodHandlerConfig<CreateApiEndpointAny>>>;

/** An endpoint without fields of one kind has `z.never()` there. */
function orEmpty(schema: z.ZodType): z.ZodType {
  return schema instanceof z.ZodNever ? z.object({}) : schema;
}

function standaloneHandler(
  endpoint: CreateApiEndpointAny,
  { handler }: MethodHandlerConfig<CreateApiEndpointAny>,
): GenericHandlerBase {
  return async (props) => {
    const { t } = sharedTranslation.scopedT(props.locale);
    const data = orEmpty(endpoint.requestSchema).safeParse(props.data);
    const urlPathParams = orEmpty(
      endpoint.requestUrlPathParamsSchema,
    ).safeParse(props.urlPathParams);
    const invalid = data.error ?? urlPathParams.error;
    if (!data.success || !urlPathParams.success || !props.user) {
      return fail({
        message: t("errors.invalidRequestDataDetail", {
          error: invalid?.message ?? "",
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const translation = endpoint.scopedTranslation.scopedT(props.locale);
    try {
      return await handler({
        ...props,
        user: props.user,
        data: data.data,
        urlPathParams: urlPathParams.data,
        t: translation.t.bind(translation),
      });
    } catch (error) {
      const failure = parseError(error);
      props.logger.error("Tool failed", failure);
      return fail({
        message: t("errorTypes.internal_error"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  };
}

export function endpointsHandler(config: StandaloneConfig): {
  tools: Partial<Record<Methods, GenericHandlerBase>>;
} {
  const tools: Partial<Record<Methods, GenericHandlerBase>> = {};
  for (const method of Object.values(Methods)) {
    const endpoint = config.endpoint[method];
    const methodConfig = config[method];
    if (endpoint && methodConfig) {
      tools[method] = standaloneHandler(endpoint, methodConfig);
    }
  }
  return { tools };
}
