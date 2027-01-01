/**
 * EndpointsPage Component
 * Wrapper component that handles endpoint logic, rendering, and UI layout
 */

"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "next-vibe/ui/components/dialog";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { P } from "next-vibe/ui/components/typography";
import {
  lazy,
  type ReactElement,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { FieldValues, UseFormReturn } from "react-hook-form";
import { z } from "zod";

import { endpointToUrlSegment } from "../../../core/core-utils/path";
import type { NavigationStackEntry } from "../../../core/definition/endpoint";
import type { CreateApiEndpointAny } from "../../../core/definition/endpoint-base";
import { ALL_METHODS, Methods } from "../../../core/definition/enums";
import { resolveResourceView } from "../../../core/definition/resource-view-resolver";
import type { CountryLanguage } from "../../../core/i18n/core/config";
import type {
  ErrorResponseType,
  ResponseType,
} from "../../../core/route/response.schema";
import type { WidgetData } from "../../../core/utils/json";
import type { JwtPayloadType } from "../../../identity/auth/types";
import { filterUserPermissionRoles } from "../../../identity/roles/enum";
import type { EndpointLogger } from "../../../logger/types";
import {
  isAgentPlatform,
  isCliPlatform,
  Platform,
} from "../../../platforms/platforms";
import { AddressStateContext } from "../../_shared/address-state-context";
import { useObserveAdminRecordCompany } from "../../_shared/admin-record-company";
import { AdminRecordContext } from "../../_shared/admin-record-context";
import { cn } from "../../_shared/cn";
import {
  extractAllFields,
  readFieldVisibility,
} from "../../_shared/field-helpers";
import {
  PickerProvider,
  usePickerCallback,
} from "../../_shared/picker-context";
import type {
  OptionsOptional,
  UseEndpointOptions,
  UseEndpointOptionsBase,
} from "../../hooks/endpoint-types";
import { scopedTranslation } from "../../hooks/i18n";
import { missingSubscriptionPathParams } from "../../hooks/subscription-path-params";
import type { ApiMutationOptions } from "../../hooks/types";
import { useEndpoint } from "../../hooks/use-endpoint";
import {
  NavigationStackProvider,
  useNavigationStack,
} from "../../hooks/use-navigation-stack";
import { useRequestInAddress } from "../../hooks/use-request-in-address";
import { scopedTranslation as collectionTranslation } from "../../templates/collection/i18n";
import {
  readResourceField,
  readResourceRecord,
  readResourceRows,
} from "../../templates/collection/projection";
import { useResourceRead } from "../../templates/collection/resource-request";
import { ToolTrailContext } from "../../templates/control-panel/context";
import { ToolPageFrameReset } from "../../templates/control-panel/frame-reset";
import { scopedTranslation as statesTranslation } from "../../templates/states/i18n";
import { OpenFailureNotice } from "../../templates/states/open-failure-notice";
import { EndpointRenderer, type SubmitButtonConfig } from "./EndpointRenderer";
import type { ToolEndpointTemplateProps } from "./ToolEndpointTemplate";

// Embedded endpoint pages, including chat, share this renderer with admin
// pages. Load the admin frame and collection workspace only when selected.
const ToolEndpointTemplate = lazy(() =>
  import("./ToolEndpointTemplate").then((module) => ({
    default: module.ToolEndpointTemplate,
  })),
);

const CollectionCanvas = lazy(() =>
  import("../../templates/collection").then((module) => ({
    default: module.CollectionCanvas,
  })),
);

export interface ResolvedReadOperation {
  form: UseFormReturn;
  response: ResponseType<WidgetData> | undefined;
  data: WidgetData | undefined;
  error: ErrorResponseType | null;
  status: "idle" | "loading" | "error" | "success";
  isLoading: boolean;
  isLoadingFresh: boolean;
  isFetching: boolean;
  isCachedData: boolean;
  cacheKey?: string;
  submitForm: () => Promise<boolean>;
  refetch: () => Promise<ResponseType<WidgetData>>;
  remove: () => void;
}

interface ResolvedCreateOperation {
  form: UseFormReturn;
  response: ResponseType<WidgetData> | undefined;
  isSubmitting: boolean;
  onSubmit: () => Promise<boolean>;
}

interface ResolvedUpdateOperation {
  form: UseFormReturn;
  response: ResponseType<WidgetData> | undefined;
  isSubmitting: boolean;
  submit: (data: FieldValues) => Promise<boolean>;
}

interface ResolvedDeleteOperation {
  form: UseFormReturn;
  response: ResponseType<WidgetData> | undefined;
  isSubmitting: boolean;
  submit: () => Promise<void>;
  submitForm: () => Promise<void>;
}

interface ResolvedEndpointState {
  read?: ResolvedReadOperation;
  create?: ResolvedCreateOperation;
  update?: ResolvedUpdateOperation;
  delete?: ResolvedDeleteOperation;
}

const resolvedEndpointStateSchema = z.custom<ResolvedEndpointState>(
  (value) => typeof value === "object" && value !== null,
);

const resourceReadSchema = z.custom<Parameters<typeof useResourceRead>[2]>(
  (value) => typeof value === "object" && value !== null,
);

const mutationOptionsSchema = z.custom<
  ApiMutationOptions<WidgetData, WidgetData, WidgetData>
>((value) => typeof value === "object" && value !== null);

const mutationOnSuccessSchema = z.custom<
  NonNullable<
    ApiMutationOptions<WidgetData, WidgetData, WidgetData>["onSuccess"]
  >
>((value) => typeof value === "function");

const recordObjectSchema = z.custom<Record<string, WidgetData>>(
  (value) =>
    typeof value === "object" && value !== null && !Array.isArray(value),
);

const widgetDataValueSchema = z.custom<WidgetData>(() => true);

function isPickerRecord(
  value: WidgetData,
): value is Record<string, WidgetData> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function formatPickerText(value: WidgetData): string {
  if (typeof value === "string") {
    return value;
  }
  if (
    typeof value === "number" ||
    typeof value === "boolean" ||
    value === null ||
    value === undefined
  ) {
    return String(value);
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  return JSON.stringify(value);
}

function EndpointPageContent({
  template,
  children,
}: {
  template?: Omit<ToolEndpointTemplateProps, "children">;
  children: ReactNode;
}): React.JSX.Element {
  return template ? (
    <ToolEndpointTemplate {...template}>{children}</ToolEndpointTemplate>
  ) : (
    // Embedded pages keep their own panels and no breadcrumbs of the host page.
    <ToolPageFrameReset>
      <ToolTrailContext.Provider value={null}>
        {children}
      </ToolTrailContext.Provider>
    </ToolPageFrameReset>
  );
}

interface EndpointsPagePropsBase<
  T extends {
    GET?: CreateApiEndpointAny;
    POST?: CreateApiEndpointAny;
    PUT?: CreateApiEndpointAny;
    PATCH?: CreateApiEndpointAny;
    DELETE?: CreateApiEndpointAny;
  },
> {
  /** Endpoint definitions (supports GET, POST, PUT, PATCH, DELETE) */
  endpoint: T;
  /** Eager root widget for the base endpoint, rendered inside its form and widget context. */
  widget?: ReactElement;
  /**
   * Optional pre-created endpoint instance from a parent's useEndpoint call.
   * When provided, EndpointsPage skips its own useEndpoint call and uses this
   * instance instead - the parent owns the query key, data, and side effects.
   * useEndpoint is still called internally (no conditional hooks) but its result
   * is discarded in favour of this instance.
   */
  endpointInstance?: ReturnType<typeof useEndpoint>;
  /** Locale for translations */
  locale: CountryLanguage;
  /** Optional description to show above the endpoint (usually not needed - comes from endpoint.description) */
  description?: string;
  /** Submit button configuration (backward compatibility - prefer using endpoint definition) */
  submitButton?: SubmitButtonConfig<string>;
  /** Enable debug logging (if not provided, reads from endpoint.debug) */
  debug?: boolean;
  /** Custom className for outer wrapper */
  className?: string;
  /** User object for permission checks */
  user: JwtPayloadType;
  /** Internal: Disable finalNavigation stack rendering (used for stacked instances) */
  _disableNavigationStack?: boolean;
  /** Force which endpoint method to render when multiple are present (e.g., both GET and PATCH) */
  forceMethod?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /**
   * Web pages: sync the widget navigation stack with the URL and browser
   * history (`?view=<alias>&...`), so Back/Forward, refresh and deep links
   * work for inline views, and plain pushes to endpoints that have their own
   * page open that page. Only for the page's main EndpointsPage, never for
   * embedded or modal ones. Ignored on CLI/MCP/native and when nested.
   */
  urlNavigation?: boolean;
  /** Optional finalNavigation overrides (e.g., to override pop behavior in modals) */
  navigationOverride?: Partial<ReturnType<typeof useNavigationStack>>;
  /**
   * When true, renders the endpoint fields in read-only display mode.
   * No form submission, no network calls.
   */
  disabled?: boolean;
  /**
   * When true, renders only response fields (for CLI/MCP result-formatter mode).
   * Passed through to EndpointRenderer.
   */
  responseOnly?: boolean;
  /**
   * Platform override. When provided, passed to EndpointRenderer.
   */
  platform: Platform;
  /**
   * Logger for all endpoint calls. Required so CLI/MCP contexts without a
   * LoggerProvider work the same as web.
   */
  logger: EndpointLogger;
}

/**
 * Props for EndpointsPage component.
 * `endpointOptions` is required when the endpoint has URL path params or cache-key fields;
 * optional (and may be omitted) when nothing is required.
 */
type EndpointsPageProps<
  T extends {
    GET?: CreateApiEndpointAny;
    POST?: CreateApiEndpointAny;
    PUT?: CreateApiEndpointAny;
    PATCH?: CreateApiEndpointAny;
    DELETE?: CreateApiEndpointAny;
  },
> = EndpointsPagePropsBase<T> & {
  [
    K in "endpointOptions" as OptionsOptional<T> extends true ? never : K
  ]: UseEndpointOptions<T>;
} & {
  [
    K in "endpointOptions" as OptionsOptional<T> extends true ? K : never
  ]?: UseEndpointOptions<T>;
};

/**
 * Internal EndpointsPage Component (wrapped by provider)
 *
 * A complete page wrapper that handles:
 * - Endpoint hook logic (useEndpoint)
 * - Card layout with header and content
 * - Title with optional counts
 * - Submit button in header (if configured)
 * - EndpointRenderer for form and response display
 */
// Internal props type - erases the conditional endpointOptions requirement for use inside the component
type EndpointsPagePropsInternal<
  T extends {
    GET?: CreateApiEndpointAny;
    POST?: CreateApiEndpointAny;
    PUT?: CreateApiEndpointAny;
    PATCH?: CreateApiEndpointAny;
    DELETE?: CreateApiEndpointAny;
  },
> = EndpointsPagePropsBase<T> & {
  endpointOptions?: UseEndpointOptionsBase<T>;
  endpointInstance?: ReturnType<typeof useEndpoint>;
};

/** Over an edit form whose record is not there yet: loading, or why not. */
function RecordPending({
  locale,
  failure,
  onRetry,
  onBack,
}: {
  locale: CountryLanguage;
  failure: ErrorResponseType | undefined;
  onRetry: () => void;
  /** The form's own back button is unseen with the form. */
  onBack: (() => void) | undefined;
}): ReactElement {
  const { t } = statesTranslation.scopedT(locale);
  const { t: tCollection } = collectionTranslation.scopedT(locale);
  return (
    <Div className="absolute inset-x-0">
      {failure ? (
        <Div role="alert">
          <EmptyBlock
            title={t("failed")}
            message={failure.message}
            action={{ label: t("retry"), onClick: onRetry }}
            secondaryAction={
              onBack && { label: tCollection("bulkCancel"), onClick: onBack }
            }
          />
        </Div>
      ) : (
        <LoadingBlock announce message={t("loading")} />
      )}
    </Div>
  );
}

function EndpointsPageInternal<
  T extends {
    GET?: CreateApiEndpointAny;
    POST?: CreateApiEndpointAny;
    PUT?: CreateApiEndpointAny;
    PATCH?: CreateApiEndpointAny;
    DELETE?: CreateApiEndpointAny;
  },
>(props: EndpointsPagePropsInternal<T>): React.JSX.Element {
  // useEndpoint mounts different hooks for each available operation. Start a
  // fresh form and subscription when that set changes under the same page.
  const methods = ALL_METHODS.filter((method) => props.endpoint[method]);
  return <EndpointsPageBody key={methods.join(",")} {...props} />;
}

function EndpointsPageBody<
  T extends {
    GET?: CreateApiEndpointAny;
    POST?: CreateApiEndpointAny;
    PUT?: CreateApiEndpointAny;
    PATCH?: CreateApiEndpointAny;
    DELETE?: CreateApiEndpointAny;
  },
>({
  endpoint,
  widget,
  locale,
  description,
  endpointOptions,
  endpointInstance: providedEndpointInstance,
  submitButton,
  debug,
  className,
  user,
  _disableNavigationStack = false,
  forceMethod,
  navigationOverride: navigationOverrideRaw,
  disabled,
  responseOnly,
  platform,
  logger,
}: EndpointsPagePropsInternal<T>): React.JSX.Element {
  // Check finalNavigation stack to render stacked endpoints (only for base layer)
  const navigation = useNavigationStack();
  const admin = useContext(AdminRecordContext);
  const pickerMode = usePickerCallback() !== undefined;

  // Extract stable Zustand refs directly - these are stable function/array references
  // that only change when the store actually changes (push/pop), not on every render.
  const navigationPop = navigation.pop;
  const navigationReplace = navigation.replace;
  const navigationStack = navigation.stack;
  const navigationIsPushPending = navigation.isPushPending;

  // Apply navigationOverride if provided.
  // IMPORTANT: navigation is a new plain object every render (useNavigationStack returns
  // { push, replace, pop, stack, canGoBack, current } inline). We must NOT put `navigation`
  // in the dep array or the body - use only the stable extracted refs so the memoized
  // object reference stays stable across renders when nothing actually changed.
  const navigationPush = navigation.push;
  const navigationCanGoBack = navigation.canGoBack;
  const navigationCurrent = navigation.current;
  const finalNavigation = useMemo(() => {
    const base = {
      push: navigationPush,
      replace: navigationReplace,
      pop: navigationPop,
      stack: navigationStack,
      canGoBack: navigationCanGoBack,
      current: navigationCurrent,
      isPushPending: navigationIsPushPending,
    };
    if (!navigationOverrideRaw) {
      return base;
    }
    const overridePush = navigationOverrideRaw.push;
    const wrappedPush = overridePush
      ? (
          ep: CreateApiEndpointAny,
          options?: Parameters<typeof navigationPush>[1],
        ): void => {
          overridePush(ep, options, navigationPush);
        }
      : navigationPush;
    return {
      ...base,
      ...navigationOverrideRaw,
      push: wrappedPush,
    };
  }, [
    navigationOverrideRaw,
    navigationStack,
    navigationPush,
    navigationReplace,
    navigationPop,
    navigationCanGoBack,
    navigationCurrent,
    navigationIsPushPending,
  ]);
  // Determine which endpoint to use for base layer
  // If forceMethod is provided, use that; otherwise use default priority
  const forcedEndpoint = forceMethod ? endpoint[forceMethod] : undefined;

  const isGetEndpoint = forcedEndpoint ? forceMethod === "GET" : !!endpoint.GET;
  const isMutationEndpoint = forcedEndpoint
    ? forceMethod === "POST" || forceMethod === "PUT" || forceMethod === "PATCH"
    : !!(endpoint.POST ?? endpoint.PUT ?? endpoint.PATCH) && !endpoint.GET;
  const isDeleteEndpoint = forcedEndpoint
    ? forceMethod === "DELETE"
    : !!endpoint.DELETE &&
      !endpoint.GET &&
      !endpoint.POST &&
      !endpoint.PUT &&
      !endpoint.PATCH;

  // Get the active endpoint definition for rendering response data
  // Priority: Forced method > GET (for response rendering) > POST/PUT/PATCH (for form) > DELETE
  const activeEndpoint =
    forcedEndpoint ??
    endpoint.GET ??
    endpoint.POST ??
    endpoint.PUT ??
    endpoint.PATCH ??
    endpoint.DELETE;

  const resourcePlan = useMemo(() => {
    const view = activeEndpoint?.ui?.view;
    if (
      !activeEndpoint ||
      !view ||
      activeEndpoint.ui?.canvas ||
      !admin ||
      !isGetEndpoint ||
      user.isPublic ||
      pickerMode ||
      widget ||
      disabled ||
      responseOnly ||
      providedEndpointInstance ||
      platform !== Platform.NEXT_PAGE
    ) {
      return undefined;
    }
    const initialRequest = readResourceRecord(
      endpointOptions?.read?.initialState,
    );
    const specialRequest = extractAllFields(activeEndpoint.fields).some(
      ([key, field]) => {
        // A filter the view names is shown as a chip on the shared list.
        if (
          view.filters?.includes(key) ||
          !("includeInCacheKey" in field) ||
          field.includeInCacheKey !== true ||
          !readFieldVisibility(field).hidden
        ) {
          return false;
        }
        const value = readResourceField(initialRequest, key);
        return value !== undefined && value !== null;
      },
    );
    if (specialRequest) {
      return undefined;
    }
    const resolved = resolveResourceView(
      activeEndpoint,
      view,
      undefined,
      filterUserPermissionRoles(user.roles),
    );
    if (!resolved.ok) {
      // Falling back to the endpoint's own widget must not pass unnoticed.
      logger.error("List view declaration is invalid, showing the widget", {
        endpoint: activeEndpoint.path.join("/"),
        issues: resolved.issues
          .map(({ path, message }) => `${path}: ${message}`)
          .join("; "),
      });
    }
    return resolved.ok && resolved.plan.columns.length
      ? resolved.plan
      : undefined;
  }, [
    activeEndpoint,
    admin,
    disabled,
    endpointOptions?.read?.initialState,
    isGetEndpoint,
    logger,
    pickerMode,
    platform,
    providedEndpointInstance,
    responseOnly,
    user,
    widget,
  ]);

  // Read configuration from endpoint definition with fallbacks

  // Use finalNavigation (override-aware) for mutation success handlers.
  // Raw Zustand refs (navigationPop, etc.) would bypass the URL-synced override.
  const finalNavigationPop = finalNavigation.pop;
  const finalNavigationReplace = finalNavigation.replace;
  const finalNavigationStack = finalNavigation.stack;

  // Build mutation options with onSuccess callback for finalNavigation
  const mutationOptionsWithNav = useMemo(() => {
    // Only work with caller's options - don't merge with endpoint options here
    // (useEndpointCreate will do that merge)
    const callerMutationOptions = endpointOptions?.create?.mutationOptions;

    // For POST/PUT endpoints, wrap to add navigation AFTER onSuccess
    if (isMutationEndpoint && (endpoint.POST ?? endpoint.PUT)) {
      const parsedCallerOnSuccess = mutationOnSuccessSchema.safeParse(
        callerMutationOptions?.onSuccess,
      );
      const callerOnSuccess = parsedCallerOnSuccess.success
        ? parsedCallerOnSuccess.data
        : undefined;

      return {
        ...callerMutationOptions,
        onSuccess: async ({
          responseData,
          requestData,
          pathParams,
          logger: callLogger,
          user: callUser,
          locale: callLocale,
        }: Parameters<
          NonNullable<
            ApiMutationOptions<WidgetData, WidgetData, WidgetData>["onSuccess"]
          >
        >[0]): Promise<void | ErrorResponseType> => {
          // Call caller's onSuccess if it exists
          const result = await callerOnSuccess?.({
            responseData,
            requestData,
            pathParams,
            logger: callLogger,
            user: callUser,
            locale: callLocale,
          });

          if (result) {
            return result;
          }

          // Handle navigation pop or replace
          const currentEntry =
            finalNavigationStack[finalNavigationStack.length - 1];
          const popCount = currentEntry?.popNavigationOnSuccess;
          const replaceConfig = currentEntry?.replaceOnSuccess;
          const successCallback = currentEntry?.onSuccessCallback;

          if (replaceConfig) {
            const urlPathParams = replaceConfig.getUrlPathParams
              ? replaceConfig.getUrlPathParams(responseData)
              : undefined;
            finalNavigationReplace(replaceConfig.endpoint, {
              urlPathParams,
              prefillFromGet: replaceConfig.prefillFromGet,
              getEndpoint: replaceConfig.prefillFromGet
                ? replaceConfig.getEndpoint
                : undefined,
            });
          } else if (popCount && popCount > 0) {
            for (let i = 0; i < popCount; i++) {
              finalNavigationPop();
            }
            successCallback?.();
          }
          return undefined;
        },
      };
    }

    return callerMutationOptions;
  }, [
    isMutationEndpoint,
    endpoint.POST,
    endpoint.PUT,
    endpointOptions?.create?.mutationOptions,
    finalNavigationPop,
    finalNavigationReplace,
    finalNavigationStack,
  ]);

  // Create wrapped PATCH mutation options with finalNavigation handling
  const patchMutationOptionsWithNav = useMemo(() => {
    const patchEndpoint = endpoint.PATCH;
    const parsedPatchOptions = mutationOptionsSchema.safeParse(
      endpointOptions?.update?.mutationOptions,
    );
    const existingPatchOptions = parsedPatchOptions.success
      ? parsedPatchOptions.data
      : undefined;

    if (!patchEndpoint) {
      return existingPatchOptions;
    }

    return {
      ...existingPatchOptions,
      onSuccess: async ({
        responseData,
        requestData,
        pathParams,
        logger: callLogger,
        user: callUser,
        locale: callLocale,
      }: Parameters<
        NonNullable<
          ApiMutationOptions<WidgetData, WidgetData, WidgetData>["onSuccess"]
        >
      >[0]): Promise<void | ErrorResponseType> => {
        // Call existing onSuccess first
        if (existingPatchOptions?.onSuccess) {
          const result = await existingPatchOptions.onSuccess({
            responseData,
            requestData,
            pathParams,
            logger: callLogger,
            user: callUser,
            locale: callLocale,
          });
          if (result) {
            return result;
          }
        }

        // Handle popNavigationOnSuccess or replaceOnSuccess from finalNavigation entry
        const currentEntry =
          finalNavigationStack[finalNavigationStack.length - 1];
        const popCount = currentEntry?.popNavigationOnSuccess;
        const replaceConfig = currentEntry?.replaceOnSuccess;
        const successCallback = currentEntry?.onSuccessCallback;

        if (replaceConfig) {
          const urlPathParams = replaceConfig.getUrlPathParams
            ? replaceConfig.getUrlPathParams(responseData)
            : undefined;
          finalNavigationReplace(replaceConfig.endpoint, {
            urlPathParams,
            prefillFromGet: replaceConfig.prefillFromGet,
            getEndpoint: replaceConfig.prefillFromGet
              ? replaceConfig.getEndpoint
              : undefined,
          });
        } else if (popCount && popCount > 0) {
          for (let i = 0; i < popCount; i++) {
            finalNavigationPop();
          }
          successCallback?.();
        }
        return undefined;
      },
    };
  }, [
    endpoint.PATCH,
    endpointOptions?.update?.mutationOptions,
    finalNavigationPop,
    finalNavigationReplace,
    finalNavigationStack,
  ]);

  // Create wrapped DELETE mutation options with finalNavigation handling
  const deleteMutationOptionsWithNav = useMemo(() => {
    const deleteEndpoint = endpoint.DELETE;
    const parsedDeleteOptions = mutationOptionsSchema.safeParse(
      endpointOptions?.delete?.mutationOptions,
    );
    const existingDeleteOptions = parsedDeleteOptions.success
      ? parsedDeleteOptions.data
      : undefined;

    if (!deleteEndpoint) {
      return existingDeleteOptions;
    }

    return {
      ...existingDeleteOptions,
      onSuccess: async ({
        responseData,
        requestData,
        pathParams,
        logger: callLogger,
        user: callUser,
        locale: callLocale,
      }: Parameters<
        NonNullable<
          ApiMutationOptions<WidgetData, WidgetData, WidgetData>["onSuccess"]
        >
      >[0]): Promise<void | ErrorResponseType> => {
        // Call existing onSuccess first
        if (existingDeleteOptions?.onSuccess) {
          const result = await existingDeleteOptions.onSuccess({
            responseData,
            requestData,
            pathParams,
            logger: callLogger,
            user: callUser,
            locale: callLocale,
          });
          if (result) {
            return result;
          }
        }

        // Handle popNavigationOnSuccess or replaceOnSuccess from finalNavigation entry
        const currentEntry =
          finalNavigationStack[finalNavigationStack.length - 1];
        const popCount = currentEntry?.popNavigationOnSuccess;
        const replaceConfig = currentEntry?.replaceOnSuccess;
        const successCallback = currentEntry?.onSuccessCallback;

        if (replaceConfig) {
          const urlPathParams = replaceConfig.getUrlPathParams
            ? replaceConfig.getUrlPathParams(responseData)
            : undefined;
          finalNavigationReplace(replaceConfig.endpoint, {
            urlPathParams,
            prefillFromGet: replaceConfig.prefillFromGet,
            getEndpoint: replaceConfig.prefillFromGet
              ? replaceConfig.getEndpoint
              : undefined,
          });
        } else if (popCount && popCount > 0) {
          for (let i = 0; i < popCount; i++) {
            finalNavigationPop();
          }
          successCallback?.();
        }
        return undefined;
      },
      // DELETE is idempotent: a 404 means the target is already gone (other
      // tab, double tap, a reply row the stream replaced). Close the delete
      // dialog like a success. Prod 12-10 01:37: the dialog stayed open on
      // the 404 and the user pressed delete ten times on a removed message.
      onError: async (
        errorContext: Parameters<
          NonNullable<
            ApiMutationOptions<WidgetData, WidgetData, WidgetData>["onError"]
          >
        >[0],
      ): Promise<void> => {
        await existingDeleteOptions?.onError?.(errorContext);
        if (errorContext.error.errorType.errorCode !== 404) {
          return;
        }
        const currentEntry =
          finalNavigationStack[finalNavigationStack.length - 1];
        const popCount = currentEntry?.popNavigationOnSuccess;
        if (popCount && popCount > 0) {
          for (let i = 0; i < popCount; i++) {
            finalNavigationPop();
          }
          currentEntry?.onSuccessCallback?.();
        }
      },
    };
  }, [
    endpoint.DELETE,
    endpointOptions?.delete?.mutationOptions,
    finalNavigationPop,
    finalNavigationReplace,
    finalNavigationStack,
  ]);

  // Merge finalNavigation-aware mutation options and endpoint's built-in options.
  // Default subscribeToEvents on for event-bearing GETs with a resource path.
  // A GET form can mount before its path is bound, and a cached response alone
  // cannot identify the resource. Explicit subscriptions still validate their
  // path in the hook. A provided endpoint instance owns its own subscription.
  const finalEndpointOptions = useMemo((): UseEndpointOptionsBase<T> => {
    const getEndpointDef = endpoint.GET;
    const parsedEvents =
      getEndpointDef && "events" in getEndpointDef
        ? recordObjectSchema.safeParse(getEndpointDef.events)
        : undefined;
    const pathParams = recordObjectSchema.safeParse(
      endpointOptions?.read?.urlPathParams,
    );
    const canAutoSubscribe =
      getEndpointDef !== undefined &&
      parsedEvents?.success === true &&
      Object.keys(parsedEvents.data).length > 0 &&
      missingSubscriptionPathParams(
        getEndpointDef.path,
        pathParams.success ? pathParams.data : undefined,
      ).length === 0;

    const baseOptions: UseEndpointOptionsBase<T> = {
      ...endpointOptions,
      subscriptionSource: _disableNavigationStack
        ? "navigation-stack"
        : "endpoint-page",
      ...(providedEndpointInstance
        ? { subscribeToEvents: false }
        : canAutoSubscribe && endpointOptions?.subscribeToEvents === undefined
          ? { subscribeToEvents: true }
          : {}),
    };

    if (resourcePlan && baseOptions.read) {
      baseOptions.read = {
        ...baseOptions.read,
        formOptions: { ...baseOptions.read.formOptions, autoSubmit: false },
      };
    }

    if (
      !mutationOptionsWithNav &&
      !patchMutationOptionsWithNav &&
      !deleteMutationOptionsWithNav
    ) {
      return baseOptions;
    }

    const result: UseEndpointOptionsBase<T> = { ...baseOptions };

    if (mutationOptionsWithNav) {
      const createOptsSchema = z.custom<UseEndpointOptionsBase<T>["create"]>(
        (value) => typeof value === "object" && value !== null,
      );
      const parsedCreate = createOptsSchema.safeParse({
        ...endpointOptions?.create,
        ...baseOptions.create,
        mutationOptions: mutationOptionsWithNav,
      });
      if (parsedCreate.success) {
        result.create = parsedCreate.data;
      }
    }

    if (patchMutationOptionsWithNav) {
      const updateOptsSchema = z.custom<UseEndpointOptionsBase<T>["update"]>(
        (value) => typeof value === "object" && value !== null,
      );
      const parsedUpdate = updateOptsSchema.safeParse({
        ...endpointOptions?.update,
        ...baseOptions.update,
        mutationOptions: patchMutationOptionsWithNav,
      });
      if (parsedUpdate.success) {
        result.update = parsedUpdate.data;
      }
    }

    if (deleteMutationOptionsWithNav) {
      const deleteOptsSchema = z.custom<UseEndpointOptionsBase<T>["delete"]>(
        (value) => typeof value === "object" && value !== null,
      );
      const parsedDelete = deleteOptsSchema.safeParse({
        ...endpointOptions?.delete,
        ...baseOptions.delete,
        mutationOptions: deleteMutationOptionsWithNav,
      });
      if (parsedDelete.success) {
        result.delete = parsedDelete.data;
      }
    }

    return result;
  }, [
    endpoint.GET,
    endpointOptions,
    providedEndpointInstance,
    resourcePlan,
    mutationOptionsWithNav,
    patchMutationOptionsWithNav,
    deleteMutationOptionsWithNav,
    _disableNavigationStack,
  ]);

  const parsedFinalOptions = z
    .custom<UseEndpointOptions<T>>(() => true)
    .parse(finalEndpointOptions);
  const ownEndpointState = useEndpoint(
    endpoint,
    parsedFinalOptions,
    logger,
    user,
  );
  const parsedEndpointState = resolvedEndpointStateSchema.safeParse(
    providedEndpointInstance ?? ownEndpointState,
  );
  const endpointState: ResolvedEndpointState = parsedEndpointState.success
    ? parsedEndpointState.data
    : {};

  // Extract response and data based on endpoint type
  let response: ResponseType<WidgetData> | undefined;
  let responseData: WidgetData | undefined;
  let isLoading = false;

  if (isGetEndpoint && endpointState.read) {
    const read = endpointState.read;
    response = read.response;
    responseData =
      read.response?.success === true ? read.response.data : undefined;
    isLoading = read.isLoading;
  } else if (
    isMutationEndpoint &&
    (endpointState.create || endpointState.update)
  ) {
    const operation = endpointState.update ?? endpointState.create;
    if (operation) {
      response = operation.response;
      // When disabled (display-only) and no mutation has been fired,
      // seed response from autoPrefillData so useWidgetValue() works.
      // Mirrors how GET endpoints use initialData to seed the response.
      if (!response && disabled) {
        const prefillData = (endpointOptions?.update?.autoPrefillData ??
          endpointOptions?.create?.autoPrefillData) as WidgetData | undefined;
        if (prefillData) {
          response = { success: true, data: prefillData };
        }
      }
      responseData = response?.success === true ? response.data : undefined;
      isLoading = operation.isSubmitting;
    }

    // CRITICAL: For mutations with prefillFromGet (GET + PATCH/PUT), use GET data for prefilling
    // The mutation response data is for showing success/error, not for prefilling the form
    if (endpointState.read) {
      const readResponse = endpointState.read.response;
      const readData =
        readResponse?.success === true ? readResponse.data : undefined;
      if (readData) {
        responseData = readData;
        // Use GET response as fallback only before any mutation has fired.
        // Once a mutation runs, its response (success or error) takes priority
        // so FormAlertWidget and AlertWidget reflect the actual mutation outcome.
        if (!response) {
          response = readResponse;
        }
      }
    }
  } else if (isDeleteEndpoint && endpointState.delete) {
    const deleteOp = endpointState.delete;
    response = deleteOp.response;
    responseData =
      deleteOp.response?.success === true ? deleteOp.response.data : undefined;
    isLoading = deleteOp.isSubmitting;
  }

  useObserveAdminRecordCompany(
    activeEndpoint,
    endpointOptions?.read?.urlPathParams,
    !disabled &&
      !responseOnly &&
      isGetEndpoint &&
      !endpointState.read?.isLoadingFresh &&
      !endpointState.read?.error
      ? responseData
      : undefined,
  );

  // Build endpoint mutations for context - memoized so WidgetContextProvider
  // does not broadcast a new context object on unrelated parent re-renders.
  const endpointMutations = useMemo(
    () => ({
      create: endpointState.create
        ? {
            submit: async (): Promise<boolean> =>
              (await endpointState.create?.onSubmit()) ?? false,
            isSubmitting: endpointState.create.isSubmitting,
          }
        : undefined,
      update: endpointState.update
        ? {
            submit: async (
              data: Record<string, WidgetData>,
            ): Promise<boolean> => {
              const saved = (await endpointState.update?.submit(data)) ?? false;
              if (saved && endpointState.read) {
                await endpointState.read.refetch();
              }
              return saved;
            },
            isSubmitting: endpointState.update.isSubmitting,
          }
        : undefined,
      delete: endpointState.delete
        ? {
            submit: async (): Promise<void> => {
              await endpointState.delete?.submit();
              if (endpointState.read) {
                await endpointState.read.refetch();
              }
            },
            isSubmitting: endpointState.delete.isSubmitting,
          }
        : undefined,
      read: endpointState.read
        ? {
            refetch: async (): Promise<void> => {
              await endpointState.read?.refetch();
            },
            refetchResult: endpointState.read.refetch,
            remove: (): void => {
              endpointState.read?.remove();
            },
            isLoading: endpointState.read.isLoading,
            isLoadingFresh: endpointState.read.isLoadingFresh,
            isFetching: endpointState.read.isFetching,
          }
        : undefined,
    }),
    [
      endpointState.create,
      endpointState.update,
      endpointState.delete,
      endpointState.read,
    ],
  );

  // An edit form of a saved record waits for that record. Shown earlier it holds
  // the definition's defaults, and saving would write those over the record.
  // Until then it keeps its place unseen and unusable, so nothing jumps.
  // Values the caller hands over (a name, an icon) are only part of the record.
  // Once shown it stays: a later refetch must not take the person's edits away.
  const recordRead =
    !disabled &&
    ((activeEndpoint?.method === Methods.PATCH && endpointState.update) ||
      (activeEndpoint?.method === Methods.PUT && endpointState.create))
      ? endpointState.read
      : undefined;
  const recordKey = JSON.stringify(
    (finalEndpointOptions.update ?? finalEndpointOptions.create)
      ?.urlPathParams ?? null,
  );
  const recordLoaded =
    recordRead?.response?.success === true && !recordRead.isLoadingFresh;
  const [shownRecordKey, setShownRecordKey] = useState(
    recordLoaded ? recordKey : null,
  );
  useEffect(() => {
    if (recordLoaded) {
      // Only after the form took the record's values over: fields that fill
      // themselves when they appear would otherwise start from the defaults
      // oxlint-disable-next-line react/set-state-in-effect -- has to follow the form's own reset effect, a render cannot see that
      setShownRecordKey(recordKey);
    }
  }, [recordLoaded, recordKey]);
  const recordFailure =
    recordRead?.response?.success === false && !recordRead.isFetching
      ? recordRead.response
      : undefined;
  const awaitsRecord =
    recordRead !== undefined &&
    shownRecordKey !== recordKey &&
    (recordLoaded ||
      recordRead.isFetching ||
      recordRead.isLoadingFresh ||
      recordFailure !== undefined);

  // Modal state tracking
  const [modalOpenState, setModalOpenState] = useState<Record<number, boolean>>(
    {},
  );

  // Check if top entry is a modal
  const topEntry = finalNavigation.stack[finalNavigation.stack.length - 1];
  const onlyModals =
    topEntry !== undefined &&
    finalNavigation.stack.every((entry) => entry.renderInModal ?? false);

  // Base layer is visible when:
  // - Disabled (read-only display mode), OR
  // - Stack is disabled, OR
  // - Stack is empty, OR
  // - Stack has ONLY modals (base is the background for them)
  const isBaseVisible =
    disabled ||
    _disableNavigationStack ||
    finalNavigation.stack.length === 0 ||
    onlyModals;

  // The base layer mounts the first time it is visible and then stays mounted
  // (hidden) to preserve its state under stacked entries. A page that opens
  // straight onto a stack entry (a tool URL restored on load) never renders a
  // hidden second copy of the same form: duplicate labels and ids broke
  // accessible names and strict locators.
  const [baseMounted, setBaseMounted] = useState(isBaseVisible);
  if (isBaseVisible && !baseMounted) {
    setBaseMounted(true);
  }

  const parsedResourceRead = resourceReadSchema.safeParse(endpointState.read);
  const resourceRead = useResourceRead(
    activeEndpoint,
    resourcePlan?.view,
    parsedResourceRead.success ? parsedResourceRead.data : undefined,
  );
  useRequestInAddress(
    activeEndpoint,
    endpointState.read?.form,
    isBaseVisible && !resourcePlan && activeEndpoint?.ui?.kind === "report",
  );
  const resourceCanvas =
    resourcePlan &&
    activeEndpoint &&
    (!responseData ||
      readResourceRows(
        responseData,
        resourcePlan.view.rows,
        resourcePlan.view.identity,
      )) ? (
      <CollectionCanvas
        endpoint={activeEndpoint}
        plan={resourcePlan}
        title={activeEndpoint.scopedTranslation
          .scopedT(locale)
          .t(activeEndpoint.titleShort ?? activeEndpoint.title)}
        locale={locale}
        data={responseData}
        read={resourceRead}
        loading={endpointState.read?.isFetching}
        instanceId="local"
      />
    ) : undefined;

  let templateProps: Omit<ToolEndpointTemplateProps, "children"> | undefined;
  if (
    activeEndpoint &&
    admin &&
    platform === Platform.NEXT_PAGE &&
    !user.isPublic &&
    !disabled &&
    !responseOnly
  ) {
    const read = isGetEndpoint ? endpointState.read : undefined;
    const operation =
      endpointState.update ?? endpointState.create ?? endpointState.delete;
    const pathParams = isGetEndpoint
      ? finalEndpointOptions.read?.urlPathParams
      : (
          finalEndpointOptions.update ??
          finalEndpointOptions.create ??
          finalEndpointOptions.delete
        )?.urlPathParams;
    templateProps = {
      endpoint: activeEndpoint,
      locale,
      response,
      data: responseData,
      pathParams,
      initialRequest: finalEndpointOptions.read?.initialState,
      values: (read ?? operation)?.form.getValues(),
      read,
      resourceCanvas: resourceCanvas !== undefined,
      admin,
    };
  }

  return (
    <>
      {!_disableNavigationStack && (
        <OpenFailureNotice locale={locale} logger={logger} />
      )}
      {/* Base endpoint layer - mounted once shown, kept to preserve state */}
      <Div
        className={cn(
          className,
          !isBaseVisible && "hidden",
          awaitsRecord && "relative",
        )}
      >
        {description && (
          <Div className="mb-6">
            <P className="text-gray-600 dark:text-gray-400">{description}</P>
          </Div>
        )}

        {activeEndpoint && baseMounted && (
          <EndpointPageContent template={templateProps}>
            {disabled && (
              <EndpointRenderer
                endpoint={activeEndpoint}
                widget={widget}
                locale={locale}
                isSubmitting={false}
                data={
                  responseData ??
                  finalEndpointOptions.create?.autoPrefillData ??
                  finalEndpointOptions.update?.autoPrefillData
                }
                className={className}
                response={response}
                endpointMutations={endpointMutations}
                logger={logger}
                user={user}
                disabled={true}
                responseOnly={responseOnly}
                platform={platform}
                navigationOverride={finalNavigation}
              />
            )}
            {!disabled && isGetEndpoint && endpointState.read && (
              <EndpointRenderer
                endpoint={activeEndpoint}
                widget={resourceCanvas ?? widget}
                form={endpointState.create?.form ?? endpointState.read.form}
                onSubmit={
                  resourceCanvas
                    ? (): void => resourceRead.apply()
                    : endpointState.create
                      ? (): void | Promise<boolean> =>
                          endpointState.create?.onSubmit()
                      : (): void | Promise<boolean> =>
                          endpointState.read?.submitForm()
                }
                locale={locale}
                isSubmitting={endpointState.create?.isSubmitting ?? isLoading}
                data={responseData}
                readPathParams={finalEndpointOptions.read?.urlPathParams}
                className={className}
                submitButton={submitButton}
                response={response}
                endpointMutations={endpointMutations}
                logger={logger}
                user={user}
                responseOnly={responseOnly}
                platform={platform}
                navigationOverride={finalNavigation}
              />
            )}
            {awaitsRecord && (
              <RecordPending
                locale={locale}
                failure={recordFailure}
                onRetry={(): void => {
                  void recordRead?.refetch();
                }}
                onBack={
                  finalNavigation.canGoBack
                    ? (): void => {
                        finalNavigation.pop();
                      }
                    : undefined
                }
              />
            )}
            {!disabled &&
              isMutationEndpoint &&
              (endpointState.create || endpointState.update) && (
                // Shown as a new instance: a widget that fills the form or its
                // own state from the record on mount must not run before it.
                <Div
                  key={awaitsRecord ? "pending" : "shown"}
                  className={awaitsRecord ? "invisible contents" : "contents"}
                >
                  <EndpointRenderer
                    endpoint={activeEndpoint}
                    widget={widget}
                    form={
                      endpointState.update?.form ?? endpointState.create?.form
                    }
                    onSubmit={(): void | Promise<boolean> =>
                      endpointState.update
                        ? endpointState.update.submit(
                            endpointState.update.form.getValues(),
                          )
                        : endpointState.create?.onSubmit()
                    }
                    locale={locale}
                    isSubmitting={
                      endpointState.update?.isSubmitting ?? isLoading
                    }
                    data={responseData}
                    className={className}
                    submitButton={submitButton}
                    response={response}
                    endpointMutations={endpointMutations}
                    logger={logger}
                    user={user}
                    responseOnly={responseOnly}
                    platform={platform}
                    navigationOverride={finalNavigation}
                  />
                </Div>
              )}
            {!disabled && isDeleteEndpoint && endpointState.delete && (
              <EndpointRenderer
                endpoint={activeEndpoint}
                widget={widget}
                form={endpointState.delete.form}
                onSubmit={(): void => {
                  void endpointState.delete?.submitForm();
                }}
                locale={locale}
                isSubmitting={isLoading}
                data={responseData}
                submitButton={submitButton}
                response={response}
                endpointMutations={endpointMutations}
                logger={logger}
                user={user}
                responseOnly={responseOnly}
                platform={platform}
                navigationOverride={finalNavigation}
              />
            )}
          </EndpointPageContent>
        )}
      </Div>

      {/* Stacked endpoint layers - each mounted to preserve state */}
      {/* Only render finalNavigation stack for base layer (not for stacked instances, not for disabled) */}
      {!disabled &&
        !_disableNavigationStack &&
        finalNavigation.stack.map((entry, index) => (
          <StackEntryLayer
            key={`nav-${entry.timestamp}-${index}`}
            entry={entry}
            index={index}
            className={className}
            submitButton={submitButton}
            debug={debug}
            user={user}
            locale={locale}
            platform={platform}
            modalOpenState={modalOpenState}
            setModalOpenState={setModalOpenState}
            finalNavigation={finalNavigation}
            logger={logger}
          />
        ))}
    </>
  );
}

/**
 * EndpointsPageInternal wrapped with NavigationStackProvider
 * This is the main export that should be used
 */
export function EndpointsPage<
  T extends {
    GET?: CreateApiEndpointAny;
    POST?: CreateApiEndpointAny;
    PUT?: CreateApiEndpointAny;
    PATCH?: CreateApiEndpointAny;
    DELETE?: CreateApiEndpointAny;
  },
>(props: EndpointsPageProps<T>): React.JSX.Element {
  const internalProps = props as EndpointsPagePropsInternal<T>;
  const { urlNavigation, endpoint, forceMethod, locale, platform } =
    internalProps;
  const baseEndpoint =
    (forceMethod ? endpoint[forceMethod] : undefined) ??
    endpoint.GET ??
    endpoint.POST ??
    endpoint.PUT ??
    endpoint.PATCH ??
    endpoint.DELETE;
  const urlSync = useMemo(
    () =>
      urlNavigation &&
      baseEndpoint &&
      !isCliPlatform(platform) &&
      !isAgentPlatform(platform)
        ? { owner: endpointToUrlSegment(baseEndpoint), locale }
        : undefined,
    [urlNavigation, baseEndpoint, platform, locale],
  );
  return (
    <NavigationStackProvider urlSync={urlSync}>
      <EndpointsPageInternal {...internalProps} />
    </NavigationStackProvider>
  );
}

EndpointsPage.displayName = "EndpointsPage";

/**
 * Helper component to render content either as a hidden div or in a Dialog modal.
 * Uses next-vibe-ui Dialog for modal rendering (web: Radix portal + focus trap,
 * CLI: Ink border + focus scope + Esc handling).
 */
function StackEntryRenderer({
  entry,
  locale,
  platform,
  isModal,
  isTopEntry,
  isVisible,
  className,
  children,
  modalOpenState,
  setModalOpenState,
  finalNavigation,
}: {
  entry: NavigationStackEntry;
  locale: CountryLanguage;
  platform: Platform;
  isModal: boolean;
  isTopEntry: boolean;
  isVisible: boolean;
  className?: string;
  children: React.ReactNode;
  modalOpenState: Record<number, boolean>;
  setModalOpenState: (
    state:
      | Record<number, boolean>
      | ((prev: Record<number, boolean>) => Record<number, boolean>),
  ) => void;
  finalNavigation: ReturnType<typeof useNavigationStack>;
}): React.JSX.Element {
  const modalIsOpen = modalOpenState[entry.timestamp] ?? true;
  const [dialogTitle, setDialogTitle] = useState<string>();
  const [dialogDescription, setDialogDescription] = useState<string>();
  const dialogTrail = useMemo(
    () => ({
      items: [],
      onPageTitle: setDialogTitle,
      onPageDescription: setDialogDescription,
    }),
    [],
  );

  if (!isModal) {
    return (
      <Div
        key={`nav-${entry.timestamp}`}
        className={cn(className, !isVisible && "hidden")}
      >
        {children}
      </Div>
    );
  }

  const { endpoint } = entry;
  const endpointTranslator = endpoint.scopedTranslation.scopedT(locale);

  return (
    <Dialog
      open={modalIsOpen}
      onOpenChange={(open) => {
        if (!open && isTopEntry) {
          setModalOpenState({
            ...modalOpenState,
            [entry.timestamp]: false,
          });
          finalNavigation.pop();
        }
      }}
    >
      {/* Dialogs share the z-[500] overlay layer with popovers/selects/menus:
          DOM (open) order stacks them, so a modal opened from the model
          selector popover covers it, and a select opened inside the modal
          covers the modal. Only the dialog scrolls: a second scroller inside
          it would keep a sticky submit button out of view. */}
      <DialogContent className="sm:max-w-[600px] max-w-[90vw] max-h-[min(80dvh,calc(100dvh-80px))] min-w-0 overflow-y-auto scroll-pb-28 [&_[data-tool-page-content]]:overflow-visible [&_[data-form-footer]]:sticky [&_[data-form-footer]]:-bottom-6 [&_[data-form-footer]]:z-10 [&_[data-form-footer]]:border-t [&_[data-form-footer]]:bg-card [&_[data-form-footer]]:py-3">
        {!isCliPlatform(platform) && (
          <>
            <DialogTitle className="sr-only">
              {dialogTitle ?? endpointTranslator.t(endpoint.title)}
            </DialogTitle>
            <DialogDescription className="sr-only">
              {dialogDescription ?? endpointTranslator.t(endpoint.description)}
            </DialogDescription>
          </>
        )}
        {/* A dialog is closed, not left: no way back in it. */}
        <ToolTrailContext.Provider value={dialogTrail}>
          <AddressStateContext.Provider value={false}>
            {children}
          </AddressStateContext.Provider>
        </ToolTrailContext.Provider>
      </DialogContent>
    </Dialog>
  );
}

function getPickerItemId(item: WidgetData): string {
  if (!isPickerRecord(item)) {
    return formatPickerText(item);
  }
  if ("id" in item) {
    return formatPickerText(item["id"] ?? "");
  }
  return JSON.stringify(item);
}

/**
 * CLI picker: fetches a list endpoint and renders a keyboard-navigable Select.
 * Used by StackEntryLayer when platform=CLI and pickerCallback is set.
 *
 * Items are extracted by looking for the pickerLabelField (e.g. "name") in each
 * item, falling back to common field names: name, title, label, id.
 */
function CliPickerSelect({
  entry,
  pickerCallbackWithPop,
  locale,
  user,
  logger,
}: {
  entry: NavigationStackEntry;
  pickerCallbackWithPop: ((value: WidgetData) => void) | undefined;
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
}): React.JSX.Element {
  const endpointInstance = useEndpoint(
    { GET: entry.endpoint },
    {
      read: {
        urlPathParams: entry.params.urlPathParams,
        initialState: entry.params.data,
      },
    },
    logger,
    user,
  );

  const readResult = endpointInstance.read;
  const parsedReadData = widgetDataValueSchema.safeParse(readResult?.data);
  const data: WidgetData | undefined = parsedReadData.success
    ? parsedReadData.data
    : undefined;

  // Extract items from the response — handle both array root and nested array fields
  const items: WidgetData[] = useMemo(() => {
    if (!data) {
      return [];
    }
    if (Array.isArray(data)) {
      return data;
    }
    if (!isPickerRecord(data)) {
      return [];
    }
    // Look for the first array-valued top-level key
    for (const val of Object.values(data)) {
      if (Array.isArray(val)) {
        return val;
      }
    }
    return [];
  }, [data]);

  // Extract label from an item using pickerLabelField or heuristic
  const labelField = entry.pickerLabelField;
  const getLabel = (item: WidgetData): string => {
    if (!isPickerRecord(item)) {
      return formatPickerText(item);
    }
    if (labelField && labelField in item) {
      return formatPickerText(item[labelField] ?? "");
    }
    for (const key of ["name", "title", "label", "id"] as const) {
      if (key in item && item[key] !== undefined && item[key] !== null) {
        return formatPickerText(item[key]);
      }
    }
    return JSON.stringify(item);
  };

  const { t: widgetT } = scopedTranslation.scopedT(locale);

  const [selected, setSelected] = useState<string | undefined>(undefined);

  const handleChange = (value: string): void => {
    const item = items.find((i) => getPickerItemId(i) === value);
    if (item && pickerCallbackWithPop) {
      pickerCallbackWithPop(item);
    }
    setSelected(value);
  };

  if (!data) {
    return <P>{widgetT("widgets.formFields.entityPicker.loading")}</P>;
  }

  if (items.length === 0) {
    return <P>{widgetT("widgets.formFields.entityPicker.noItems")}</P>;
  }

  return (
    <Select value={selected} onValueChange={handleChange}>
      <SelectTrigger>
        <SelectValue
          placeholder={widgetT("widgets.formFields.entityPicker.select")}
        />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => {
          const id = getPickerItemId(item);
          return (
            <SelectItem key={id} value={id}>
              {getLabel(item)}
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}

/**
 * Component to render a single finalNavigation stack entry
 * Handles hook calls at proper component level (not inside map)
 */
function StackEntryLayer({
  entry,
  index,
  className,
  submitButton,
  debug,
  user,
  locale,
  platform,
  modalOpenState,
  setModalOpenState,
  finalNavigation,
  logger,
}: {
  entry: NavigationStackEntry;
  index: number;
  className?: string;
  submitButton?: SubmitButtonConfig<string>;
  debug?: boolean;
  user: JwtPayloadType;
  locale: CountryLanguage;
  platform: Platform;
  modalOpenState: Record<number, boolean>;
  setModalOpenState: (
    state:
      | Record<number, boolean>
      | ((prev: Record<number, boolean>) => Record<number, boolean>),
  ) => void;
  finalNavigation: ReturnType<typeof useNavigationStack>;
  logger: EndpointLogger;
}): React.JSX.Element | null {
  const isTopEntry = index === finalNavigation.stack.length - 1;
  const isBackgroundOfModal =
    !isTopEntry &&
    finalNavigation.stack
      .slice(index + 1)
      .every((above) => above.renderInModal ?? false);

  // Show if: top entry OR background layer of a modal
  const isVisible = isTopEntry || isBackgroundOfModal;
  // A modal stays a modal while a picker opens above it. Turning it into a
  // plain layer would remount its form and drop everything typed so far.
  const isModal =
    (entry.renderInModal ?? false) &&
    (isTopEntry || (isBackgroundOfModal && !isCliPlatform(platform)));
  const method = entry.endpoint.method;

  // Hooks called at top level of this component (before any conditional returns)
  const navigationPop = finalNavigation.pop;
  const navigationPush = finalNavigation.push;
  const navigationReplace = finalNavigation.replace;
  // Expose the current entry as a single-element stack so that
  // mutationOptionsWithNav inside the stacked EndpointsPageInternal can read
  // popNavigationOnSuccess, replaceOnSuccess, onSuccessCallback from it.
  // The endpoint hooks already apply definition callbacks.
  const entryStack = useMemo(() => [entry], [entry]);
  const closedModal = useRef<number | undefined>(undefined);
  const closeModal = useCallback((): void => {
    // Older picker widgets also pop after selecting. Close this layer once.
    if (closedModal.current === entry.timestamp) {
      return;
    }
    closedModal.current = entry.timestamp;
    setModalOpenState(
      (prev: Record<number, boolean>): Record<number, boolean> => ({
        ...prev,
        [entry.timestamp]: false,
      }),
    );
    navigationPop();
  }, [entry.timestamp, navigationPop, setModalOpenState]);

  const navigationOverride = useMemo(
    () => ({
      push: navigationPush,
      replace: navigationReplace,
      pop: isModal ? closeModal : navigationPop,
      canGoBack: true,
      stack: entryStack,
      current: entry,
    }),
    [
      closeModal,
      entry,
      entryStack,
      isModal,
      navigationPop,
      navigationPush,
      navigationReplace,
    ],
  );

  const pickerCallback = entry.pickerCallback;
  const selectPickerValue = useCallback(
    (value: WidgetData): void => {
      pickerCallback?.(value);
      if (isModal) {
        closeModal();
      } else {
        navigationPop();
      }
    },
    [pickerCallback, isModal, closeModal, navigationPop],
  );
  const pickerCallbackWithPop = pickerCallback ? selectPickerValue : undefined;

  // CLI picker mode: when pickerCallback is set and platform is CLI, render an
  // interactive Select instead of the full widget (Button onClick doesn't work in Ink)
  if (
    entry.pickerCallback &&
    platform !== undefined &&
    isCliPlatform(platform)
  ) {
    return (
      <CliPickerSelect
        entry={entry}
        pickerCallbackWithPop={pickerCallbackWithPop}
        locale={locale}
        user={user}
        logger={logger}
      />
    );
  }

  // Don't render if not visible
  if (!isVisible) {
    return null;
  }

  // Render appropriate endpoint based on method
  if (method === Methods.GET) {
    return (
      <PickerProvider onSelect={pickerCallbackWithPop}>
        <StackEntryRenderer
          entry={entry}
          locale={locale}
          platform={platform}
          isModal={isModal}
          isTopEntry={isTopEntry}
          isVisible={isVisible}
          className={className}
          modalOpenState={modalOpenState}
          setModalOpenState={setModalOpenState}
          finalNavigation={finalNavigation}
        >
          <EndpointsPageInternal
            logger={logger}
            endpoint={{ GET: entry.endpoint }}
            locale={locale}
            className={className}
            endpointOptions={{
              read: {
                urlPathParams: entry.params.urlPathParams,
                initialState: entry.params.data,
              },
            }}
            submitButton={submitButton}
            debug={debug}
            user={user}
            platform={platform}
            _disableNavigationStack={true}
            navigationOverride={navigationOverride}
          />
        </StackEntryRenderer>
      </PickerProvider>
    );
  }

  if (method === Methods.POST) {
    return (
      <PickerProvider onSelect={pickerCallbackWithPop}>
        <StackEntryRenderer
          entry={entry}
          locale={locale}
          platform={platform}
          isModal={isModal}
          isTopEntry={isTopEntry}
          isVisible={isVisible}
          className={className}
          modalOpenState={modalOpenState}
          setModalOpenState={setModalOpenState}
          finalNavigation={finalNavigation}
        >
          <EndpointsPageInternal
            logger={logger}
            user={user}
            platform={platform}
            endpoint={{ POST: entry.endpoint }}
            locale={locale}
            className={className}
            endpointOptions={{
              create: {
                urlPathParams: entry.params.urlPathParams,
                autoPrefillData: entry.params.data,
              },
            }}
            submitButton={submitButton}
            debug={debug}
            _disableNavigationStack={true}
            navigationOverride={navigationOverride}
          />
        </StackEntryRenderer>
      </PickerProvider>
    );
  }

  if (method === Methods.PATCH && entry.prefillFromGet && entry.getEndpoint) {
    return (
      <PickerProvider onSelect={pickerCallbackWithPop}>
        <StackEntryRenderer
          entry={entry}
          locale={locale}
          platform={platform}
          isModal={isModal}
          isTopEntry={isTopEntry}
          isVisible={isVisible}
          className={className}
          modalOpenState={modalOpenState}
          setModalOpenState={setModalOpenState}
          finalNavigation={finalNavigation}
        >
          <EndpointsPageInternal
            logger={logger}
            user={user}
            platform={platform}
            endpoint={{ GET: entry.getEndpoint, PATCH: entry.endpoint }}
            locale={locale}
            className={className}
            forceMethod={method}
            endpointOptions={{
              read: {
                urlPathParams: entry.params.urlPathParams,
              },
              update: {
                urlPathParams: entry.params.urlPathParams,
                autoPrefillData: entry.params.data,
                // When prefillFromGet provides data, also pass as initialState
                // so it takes priority over the GET response shape
                ...(entry.params.data
                  ? { initialState: entry.params.data }
                  : {}),
              },
            }}
            submitButton={submitButton}
            debug={debug}
            _disableNavigationStack={true}
            navigationOverride={navigationOverride}
          />
        </StackEntryRenderer>
      </PickerProvider>
    );
  }

  if (method === Methods.PATCH) {
    return (
      <PickerProvider onSelect={pickerCallbackWithPop}>
        <StackEntryRenderer
          entry={entry}
          locale={locale}
          platform={platform}
          isModal={isModal}
          isTopEntry={isTopEntry}
          isVisible={isVisible}
          className={className}
          modalOpenState={modalOpenState}
          setModalOpenState={setModalOpenState}
          finalNavigation={finalNavigation}
        >
          <EndpointsPageInternal
            logger={logger}
            user={user}
            platform={platform}
            endpoint={{ PATCH: entry.endpoint }}
            locale={locale}
            className={className}
            forceMethod={method}
            endpointOptions={{
              update: {
                urlPathParams: entry.params.urlPathParams,
                autoPrefillData: entry.params.data,
              },
            }}
            submitButton={submitButton}
            debug={debug}
            _disableNavigationStack={true}
            navigationOverride={navigationOverride}
          />
        </StackEntryRenderer>
      </PickerProvider>
    );
  }

  if (method === Methods.DELETE) {
    return (
      <PickerProvider onSelect={pickerCallbackWithPop}>
        <StackEntryRenderer
          entry={entry}
          locale={locale}
          platform={platform}
          isModal={isModal}
          isTopEntry={isTopEntry}
          isVisible={isVisible}
          className={className}
          modalOpenState={modalOpenState}
          setModalOpenState={setModalOpenState}
          finalNavigation={finalNavigation}
        >
          <EndpointsPageInternal
            logger={logger}
            user={user}
            platform={platform}
            endpoint={{ DELETE: entry.endpoint }}
            locale={locale}
            className={className}
            endpointOptions={{
              delete: {
                urlPathParams: entry.params.urlPathParams,
                autoPrefillData: {
                  ...entry.params.urlPathParams,
                  ...entry.params.data,
                },
              },
            }}
            debug={debug}
            _disableNavigationStack={true}
            navigationOverride={navigationOverride}
          />
        </StackEntryRenderer>
      </PickerProvider>
    );
  }

  if (method === Methods.PUT) {
    const endpointConfig =
      entry.prefillFromGet && entry.getEndpoint
        ? { GET: entry.getEndpoint, PUT: entry.endpoint }
        : { PUT: entry.endpoint };

    return (
      <StackEntryRenderer
        entry={entry}
        locale={locale}
        platform={platform}
        isModal={isModal}
        isTopEntry={isTopEntry}
        isVisible={isVisible}
        className={className}
        modalOpenState={modalOpenState}
        setModalOpenState={setModalOpenState}
        finalNavigation={finalNavigation}
      >
        <EndpointsPageInternal
          logger={logger}
          user={user}
          platform={platform}
          endpoint={endpointConfig}
          locale={locale}
          className={className}
          forceMethod={method}
          endpointOptions={{
            ...(entry.prefillFromGet
              ? {
                  read: {
                    urlPathParams: entry.params.urlPathParams,
                  },
                }
              : {}),
            create: {
              urlPathParams: entry.params.urlPathParams,
              autoPrefillData: entry.params.data,
              // When prefillFromGet provides data, also pass as initialState
              // so it takes priority over the GET response shape
              // (GET may nest data differently than the PUT form expects)
              ...(entry.prefillFromGet && entry.params.data
                ? { initialState: entry.params.data }
                : {}),
            },
          }}
          submitButton={submitButton}
          debug={debug}
          _disableNavigationStack={true}
          navigationOverride={navigationOverride}
        />
      </StackEntryRenderer>
    );
  }

  return null;
}
