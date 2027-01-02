"use client";

/**
 * Uncensored-model consent: client state used outside this endpoint's own
 * widget (chat composer gate, chat settings, API keys page).
 */

import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { useTranslation } from "next-vibe/core/i18n/core/client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { isOnline } from "next-vibe/ui/lib/media";
import { buildKey } from "next-vibe/unified-ui/hooks/query-key-builder";
import { apiClient, queryClient } from "next-vibe/unified-ui/hooks/store";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { useCallback, useMemo, useState } from "react";
import { create } from "zustand";

import { type ChatModelId, getChatModelById } from "../../ai-stream/models";
import { useBootSeed, useChatBootContext } from "../../chat/hooks/context";
import { useModelSelectorState } from "../../chat/hooks/model-selector-state";
import type { PUBLIC_RULES_VERSION } from "./constants";
import { arePublicRulesCurrent, isUncensoredContent } from "./constants";
import type { UncensoredConsentStatus } from "./definition";
import uncensoredConsentEndpoints from "./definition";

const STATUS_STALE_MS = 5 * 60 * 1000;

function writeStatusCache(
  status: UncensoredConsentStatus,
  logger: EndpointLogger,
): void {
  apiClient.updateEndpointData(uncensoredConsentEndpoints.GET, logger, () =>
    success(status),
  );
}

/**
 * Consent as the client last saw it: true / false, or null when the status was
 * never loaded or was invalidated (callers then let the server decide).
 */
function getCachedUncensoredConsent(logger: EndpointLogger): boolean | null {
  const key = buildKey<CreateApiEndpointAny>(
    "query",
    uncensoredConsentEndpoints.GET,
    undefined,
    logger,
  );
  // Identity refresh invalidates queries while their old data is still present.
  const query = queryClient.getQueryState<
    ResponseType<UncensoredConsentStatus>
  >([key]);
  const cached = query?.isInvalidated ? undefined : query?.data;
  return cached?.success ? cached.data.consented : null;
}

/** The server refused a run for missing consent: remember that locally. */
export function markUncensoredConsentMissing(logger: EndpointLogger): void {
  apiClient.updateEndpointData(
    uncensoredConsentEndpoints.GET,
    logger,
    (cached) =>
      success({
        ...(cached?.success ? cached.data : {}),
        consented: false,
        consentedAt: null,
        version: null,
      }),
  );
}

/** Refresh admission after a public thread read or write was refused. */
export function refreshPublicFolderConsent(logger: EndpointLogger): void {
  apiClient.updateEndpointData(
    uncensoredConsentEndpoints.GET,
    logger,
    (cached) =>
      cached?.success
        ? success({
            ...cached.data,
            publicRulesAcceptedAt: null,
            publicRulesVersion: null,
          })
        : cached,
  );
  void apiClient.refetchEndpointVariants(
    uncensoredConsentEndpoints.GET,
    logger,
  );
}

export interface UseUncensoredConsentReturn {
  /** null while the status is still loading */
  consented: boolean | null;
  consentedAt: Date | null;
  /** Consent stored for an older consent text: ask again */
  isOutdated: boolean;
  isSaving: boolean;
  publicRulesAccepted: boolean;
  publicBanReason: UncensoredConsentStatus["publicBanReason"];
  statusError: string | undefined;
  refresh: () => void;
  agree: (
    publicRulesVersion?: typeof PUBLIC_RULES_VERSION,
  ) => Promise<ResponseType<UncensoredConsentStatus>>;
  withdraw: () => Promise<ResponseType<UncensoredConsentStatus>>;
}

export async function submitUncensoredConsent(
  user: JwtPayloadType,
  logger: EndpointLogger,
  locale: CountryLanguage,
  publicRulesVersion?: typeof PUBLIC_RULES_VERSION,
): Promise<ResponseType<UncensoredConsentStatus>> {
  const admission: { status?: UncensoredConsentStatus } = {};
  const result = await apiClient.mutate(
    uncensoredConsentEndpoints.POST,
    logger,
    user,
    publicRulesVersion === undefined
      ? { confirm: true }
      : { confirm: true, acceptPublicRulesVersion: publicRulesVersion },
    undefined,
    locale,
    {
      // Not idempotent: a repeat records a second "accepted" funnel event.
      // A loss that may have reached us is settled by confirmLostWrite.
      retryPreRequestTransport: { idempotent: false },
      confirmLostWrite: async () => {
        if (!isOnline()) {
          return false;
        }
        // Check the decision before the transport reports a failed write.
        // The server can accept consent even when the response body is lost.
        const status = await apiClient.fetch(
          uncensoredConsentEndpoints.GET,
          logger,
          user,
          undefined,
          undefined,
          locale,
          { asksAboutLostWrite: true },
        );
        if (
          !status.success ||
          !status.data.consented ||
          (publicRulesVersion !== undefined &&
            !arePublicRulesCurrent(
              status.data.publicRulesAcceptedAt,
              status.data.publicRulesVersion,
            ))
        ) {
          return false;
        }
        admission.status = status.data;
        return true;
      },
    },
  );
  return !result.success && admission.status
    ? success(admission.status)
    : result;
}

export function useUncensoredConsent(
  user: JwtPayloadType,
  logger: EndpointLogger,
  readStatus = true,
  publicFolder = false,
): UseUncensoredConsentReturn {
  const hasLead = Boolean(user.leadId);
  const initialData = useBootSeed(useChatBootContext().initialPublicConsent);
  const query = useApiQuery({
    endpoint: uncensoredConsentEndpoints.GET,
    logger,
    user,
    options: {
      enabled: hasLead && readStatus,
      staleTime: publicFolder ? 0 : STATUS_STALE_MS,
      refetchOnWindowFocus: publicFolder,
      initialData,
    },
  });
  const { locale } = useTranslation();
  const [isSaving, setIsSaving] = useState(false);
  const status = hasLead ? query.data : undefined;

  const agree = useCallback(
    async (
      publicRulesVersion?: typeof PUBLIC_RULES_VERSION,
    ): Promise<ResponseType<UncensoredConsentStatus>> => {
      setIsSaving(true);
      try {
        const result = await submitUncensoredConsent(
          user,
          logger,
          locale,
          publicRulesVersion,
        );
        if (result.success) {
          writeStatusCache(result.data, logger);
        }
        return result;
      } finally {
        setIsSaving(false);
      }
    },
    [logger, user, locale],
  );

  const withdraw = useCallback(async (): Promise<
    ResponseType<UncensoredConsentStatus>
  > => {
    setIsSaving(true);
    const result = await apiClient.mutate(
      uncensoredConsentEndpoints.DELETE,
      logger,
      user,
      undefined,
      undefined,
      locale,
    );
    setIsSaving(false);
    if (result.success) {
      writeStatusCache(result.data, logger);
    }
    return result;
  }, [logger, user, locale]);

  return useMemo(
    () => ({
      consented: status ? status.consented : null,
      consentedAt: status?.consentedAt ? new Date(status.consentedAt) : null,
      isOutdated: Boolean(status && !status.consented && status.consentedAt),
      isSaving,
      publicRulesAccepted: arePublicRulesCurrent(
        status?.publicRulesAcceptedAt,
        status?.publicRulesVersion,
      ),
      publicBanReason: status?.publicBanReason,
      statusError: query.error?.message,
      refresh: query.refetch,
      agree,
      withdraw,
    }),
    [status, isSaving, query.error, query.refetch, agree, withdraw],
  );
}

/**
 * May this client read the given root folder yet? Reads of the public root
 * are refused (403) until the visitor accepted the age check and the current
 * public rules, so surfaces that list it wait for this instead of firing
 * requests the server must refuse. Other roots: always true. Public root:
 * null while the status loads, true once admitted, false while consent or
 * current rules are missing or a public ban applies. A status that failed to
 * load lets the server decide (true).
 */
export function usePublicFolderAdmission(
  rootFolderId: DefaultFolderId,
  user: JwtPayloadType,
  logger: EndpointLogger,
): boolean | null {
  const publicRoot = rootFolderId === DefaultFolderId.PUBLIC;
  const consent = useUncensoredConsent(user, logger, publicRoot, true);
  if (!publicRoot || consent.statusError) {
    return true;
  }
  if (consent.consented === null) {
    return null;
  }
  return (
    consent.consented && consent.publicRulesAccepted && !consent.publicBanReason
  );
}

/** Why the consent dialog is open. */
export type UncensoredConsentPrompt =
  /** an uncensored model became active (picker, skill variant, link) */
  | "select"
  /** a send was held back (client check or server refusal) */
  | "send";

interface UncensoredConsentGateState {
  open: boolean;
  prompt: UncensoredConsentPrompt;
  modelName: string | null;
  /** The composer holds a message that should go out right after agreeing */
  resendOnAgree: boolean;
  request: (params: {
    prompt: UncensoredConsentPrompt;
    modelName: string | null;
    resendOnAgree: boolean;
  }) => void;
  close: () => void;
}

/**
 * Global open-state of the consent dialog: the stream hook (outside React
 * render) asks for it, the composer gate renders it.
 */
export const useUncensoredConsentGate = create<UncensoredConsentGateState>(
  (set) => ({
    open: false,
    prompt: "select",
    modelName: null,
    resendOnAgree: false,
    request: ({ prompt, modelName, resendOnAgree }): void =>
      set({ open: true, prompt, modelName, resendOnAgree }),
    close: (): void => set({ open: false, resendOnAgree: false }),
  }),
);

/**
 * Composer pre-send check: true = send now. false = the composer keeps the
 * text, because the chat still waits for a model choice (the selector opens)
 * or the model is uncensored and this person has not consented (the consent
 * dialog opens and the message goes out right after they agree).
 */
export function canSendWithModel(
  modelId: ChatModelId | null | undefined,
  logger: EndpointLogger,
  resendOnAgree = true,
): boolean {
  const selector = useModelSelectorState.getState();
  if (selector.modelChoiceOpen) {
    selector.setModelSelectorOpen(true);
    return false;
  }
  const model = getChatModelById(modelId);
  if (
    !model ||
    !isUncensoredContent(model.content) ||
    getCachedUncensoredConsent(logger) !== false
  ) {
    return true;
  }
  useUncensoredConsentGate.getState().request({
    prompt: "send",
    modelName: model.name,
    resendOnAgree,
  });
  return false;
}

/** Consent, asked for when unknown. Null: no answer, the server decides. */
export async function resolveUncensoredConsent(
  user: JwtPayloadType,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<boolean | null> {
  const cached = getCachedUncensoredConsent(logger);
  if (cached !== null) {
    return cached;
  }
  const result = await apiClient.fetch(
    uncensoredConsentEndpoints.GET,
    logger,
    user,
    undefined,
    undefined,
    locale,
  );
  if (result.success && getCachedUncensoredConsent(logger) === null) {
    writeStatusCache(result.data, logger);
  }
  return result.success ? result.data.consented : null;
}

/** Resolve a cold consent cache before the composer creates a thread. */
export async function checkUncensoredConsentBeforeSend(
  modelId: ChatModelId | null | undefined,
  user: JwtPayloadType,
  logger: EndpointLogger,
  locale: CountryLanguage,
  resendOnAgree?: boolean,
): Promise<boolean> {
  if (isUncensoredContent(getChatModelById(modelId)?.content)) {
    await resolveUncensoredConsent(user, logger, locale);
  }
  return canSendWithModel(modelId, logger, resendOnAgree);
}
