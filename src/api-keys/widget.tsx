"use client";

import { useProviderAvailability } from "next-vibe/agent/availability/env-availability-store";
import { getAvailableChatModelCount } from "next-vibe/agent/models/all-models";
import { useUncensoredConsent } from "next-vibe/agent/models/uncensored-consent/hooks";
import { UserRole } from "next-vibe/identity/roles/enum";
import { isCliPlatform } from "next-vibe/platforms/platforms";
import { Alert, AlertDescription } from "next-vibe/ui/components/alert";
import { Button } from "next-vibe/ui/components/button";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Key } from "next-vibe/ui/components/icons/Key";
import { Label } from "next-vibe/ui/components/label";
import { Link } from "next-vibe/ui/components/link";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Span } from "next-vibe/ui/components/span";
import { H2, P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { AdminRecordContext } from "next-vibe/unified-ui/_shared/admin-record-context";
import {
  useWidgetContext,
  useWidgetForm,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetPlatform,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import { scopedTranslation as actionTranslation } from "next-vibe/unified-ui/templates/action/i18n";
import type { JSX } from "react";
import { useContext, useState } from "react";
import { z } from "zod";

import type revokeEndpoints from "./[id]/definition";
import { API_UNLOCK_PATH, getApiAccessPrices } from "./access";
import { ApiKeyCreationAction, ApiKeyRevocationAction } from "./action-widget";
import { API_DOCS_PATH } from "./constants";
import apiKeysEndpoints from "./definition";
import type reviewDefinitions from "./review/definition";
import apiUnlockEndpoints from "./unlock/definition";
import { ApiUnlockHold } from "./unlock/enum";
import { scopedTranslation as unlockTranslation } from "./unlock/i18n";
import { ApiKeySetup } from "./widget/editor-setup";
import { ApiKeyRecord } from "./widget/key-record";

function ApiKeysIntroduction(): JSX.Element {
  const t = useWidgetTranslation<typeof apiKeysEndpoints.GET>();
  const user = useWidgetUser();
  const availability = useProviderAvailability();
  const isAdmin = !user.isPublic && user.roles.includes(UserRole.ADMIN);
  const modelCount = getAvailableChatModelCount(isAdmin, availability);

  return (
    <P className="m-0 px-1 text-sm text-muted-foreground">
      {t("widget.intro", { modelCount })}
    </P>
  );
}

function ApiKeysConsent({
  onError,
}: {
  onError: (message: string | null) => void;
}): JSX.Element {
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const t = useWidgetTranslation<typeof apiKeysEndpoints.GET>();
  const consent = useUncensoredConsent(user, logger);

  const handleChange = (allow: boolean): void => {
    onError(null);
    void (async (): Promise<void> => {
      const result = allow ? await consent.agree() : await consent.withdraw();
      if (!result.success) {
        onError(result.message ?? t("widget.uncensoredFailed"));
      }
    })();
  };

  return (
    <Div className="mt-1 flex items-start gap-3 rounded-lg border border-warning/30 bg-warning/5 p-3">
      <Checkbox
        id="api-keys-uncensored-consent"
        className="mt-0.5"
        checked={consent.consented === true}
        disabled={consent.consented === null || consent.isSaving}
        onCheckedChange={handleChange}
      />
      <Div className="flex min-w-0 flex-col gap-1">
        <Label
          htmlFor="api-keys-uncensored-consent"
          className="cursor-pointer text-sm font-semibold leading-snug"
        >
          {t("widget.uncensoredLabel")}
        </Label>
        <Span className="text-xs leading-relaxed text-muted-foreground">
          {t("widget.uncensoredHint")}
        </Span>
      </Div>
    </Div>
  );
}

export function ApiKeysContainer(): JSX.Element {
  const data = useWidgetValue<typeof apiKeysEndpoints.GET>();
  const response = useWidgetResponse();
  const admin = useContext(AdminRecordContext);
  const headerSize = admin ? "page" : "section";
  const { pop, canGoBack } = useWidgetNavigation();
  const { endpointMutations } = useWidgetContext();
  const t = useWidgetTranslation<typeof apiKeysEndpoints.GET>();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const platform = useWidgetPlatform();
  const [selectedKeyId, setSelectedKeyId] = useState<string>();
  const [error, setError] = useState<string | null>(null);
  const refreshList = (): void => {
    void endpointMutations?.read?.refetch?.();
    void apiClient.refetchEndpoint(apiKeysEndpoints.GET, logger);
  };

  if (response?.success === false) {
    return (
      <WidgetShell layout="page">
        <WidgetHeader size={headerSize} title={t("list.title")} />
        <EmptyBlock
          title={t("widget.loadFailed")}
          icon={<Key />}
          action={
            endpointMutations?.read
              ? {
                  label: t("widget.retry"),
                  onClick: () => void endpointMutations.read?.refetch(),
                }
              : undefined
          }
        />
      </WidgetShell>
    );
  }

  if (!data) {
    return (
      <WidgetShell layout="page">
        <WidgetHeader size={headerSize} title={t("list.title")} />
        <LoadingBlock message={t("widget.loading")} />
      </WidgetShell>
    );
  }

  const prices = getApiAccessPrices(locale);
  const needsVerification =
    data.apiUnlock.hold === ApiUnlockHold.PAYMENT_RISK &&
    data.apiUnlock.trustedCreditsLeft <= 0;
  const renderKeyPage = (
    creation: JSX.Element,
    apiKey: string | undefined,
  ): JSX.Element => (
    <>
      <Div className="grid min-w-0 items-start gap-4 @lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Div className="flex min-w-0 flex-col gap-3">
          <H2 className="m-0 text-base font-semibold">
            {t("widget.keysTitle")}
          </H2>
          {data.keys.length === 0 ? (
            <EmptyBlock
              icon={<Key />}
              title={t("widget.empty")}
              message={t("widget.emptyHint")}
            />
          ) : (
            data.keys.map((key) => (
              <ApiKeyRecord
                key={key.id}
                apiKey={key}
                resetsAt={data.spendResetsAt}
                onSaved={(): void => {
                  void endpointMutations?.read?.refetch?.();
                }}
                onError={setError}
                onRevoke={() => setSelectedKeyId(key.id)}
              />
            ))
          )}
        </Div>

        <Div className="flex min-w-0 flex-col gap-3">
          <H2 className="m-0 text-base font-semibold">{t("create.title")}</H2>
          {creation}
          {!data.isPaid && !needsVerification && (
            <P className="m-0 text-xs text-muted-foreground">
              {t("widget.createInactiveHint")}
            </P>
          )}
          {!admin && <ApiKeysConsent onError={setError} />}
        </Div>
      </Div>

      {selectedKeyId && (
        <ApiKeyRevocationAction
          id={selectedKeyId}
          onChanged={refreshList}
          onClose={() => setSelectedKeyId(undefined)}
        />
      )}

      {admin ? (
        <Link
          href={`/${locale}/${API_DOCS_PATH}`}
          className="self-start text-sm font-medium text-primary hover:underline"
        >
          {t("widget.docsLink")}
        </Link>
      ) : (
        <ApiKeySetup baseUrl={data.baseUrl} apiKey={apiKey} />
      )}
    </>
  );

  return (
    <WidgetShell layout={admin ? "page" : undefined} className="gap-4">
      <WidgetHeader
        size={headerSize}
        title={t("list.title")}
        subtitle={admin ? t("widget.adminOverview") : undefined}
        backButton={
          canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={(): void => {
                pop();
              }}
              className="gap-1.5 -ml-1"
            >
              <ChevronLeft className="h-4 w-4" />
              {t("widget.back")}
            </Button>
          ) : undefined
        }
      />

      {!admin && <ApiKeysIntroduction />}

      {error ? (
        <Alert variant="destructive" className="mx-1">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : undefined}

      {!data.isPaid && !needsVerification && (
        <Div
          data-testid="api-keys-paid-notice"
          className="flex flex-col gap-2 rounded-xl border border-primary/40 bg-primary/5 p-4"
        >
          <Span className="text-sm font-semibold">
            {t("widget.upgradeTitle", { subPrice: prices.subPrice })}
          </Span>
          <P className="m-0 text-xs text-muted-foreground">
            {t("widget.upgradeBody")}
          </P>
          <Link
            href={`/${locale}/${API_UNLOCK_PATH}`}
            className="inline-flex h-10 items-center self-start rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            {t("widget.upgradeCta")}
          </Link>
        </Div>
      )}

      {data.apiUnlock.hold === ApiUnlockHold.PAYMENT_RISK ||
      (data.isPaid && !data.apiUnlock.unlocked && !admin) ? (
        <EndpointsPage
          logger={logger}
          endpoint={apiUnlockEndpoints}
          forceMethod="GET"
          locale={locale}
          user={user}
          platform={platform}
        />
      ) : undefined}

      <ApiKeyCreationAction
        canReview={data.isPaid && !needsVerification}
        onChanged={refreshList}
        render={renderKeyPage}
      />
    </WidgetShell>
  );
}

export function ApiKeyCreateWidget(): JSX.Element | null {
  const logger = useWidgetLogger();
  const responseOnly = useWidgetResponseOnly();
  const platform = useWidgetPlatform();
  const value = useWidgetValue<typeof apiKeysEndpoints.POST>();
  const t = useWidgetTranslation<typeof apiKeysEndpoints.POST>();
  if (responseOnly) {
    return value?.id ? (
      <WidgetShell>
        <Alert variant="success">{t("create.success.title")}</Alert>
        <Span>{value.id}</Span>
        {isCliPlatform(platform) && value.key && (
          <Div className="flex flex-col gap-1">
            <Span>{t("create.response.key")}</Span>
            <Span className="break-all font-mono">{value.key}</Span>
          </Div>
        )}
      </WidgetShell>
    ) : null;
  }
  return (
    <WidgetShell layout="page">
      <WidgetHeader title={t("create.title")} />
      <ApiKeyCreationAction
        onChanged={() =>
          void apiClient.refetchEndpoint(apiKeysEndpoints.GET, logger)
        }
      />
    </WidgetShell>
  );
}

export function ApiKeyRevokeWidget(): JSX.Element | null {
  const logger = useWidgetLogger();
  const form = useWidgetForm<typeof revokeEndpoints.DELETE>();
  const responseOnly = useWidgetResponseOnly();
  const value = useWidgetValue<typeof revokeEndpoints.DELETE>();
  const t = useWidgetTranslation<typeof revokeEndpoints.DELETE>();
  const selected = z.uuid().safeParse(form?.watch("id"));
  if (responseOnly) {
    return value?.message ? (
      <Alert variant="success">{value.message}</Alert>
    ) : null;
  }
  return (
    <WidgetShell layout="page">
      <WidgetHeader title={t("revoke.title")} />
      {selected.success && (
        <ApiKeyRevocationAction
          id={selected.data}
          onChanged={() =>
            void apiClient.refetchEndpoint(apiKeysEndpoints.GET, logger)
          }
        />
      )}
    </WidgetShell>
  );
}

export function ApiKeyReviewWidget(): JSX.Element | null {
  const locale = useWidgetLocale();
  const value = useWidgetValue<typeof reviewDefinitions.GET>();
  const { t } = actionTranslation.scopedT(locale);
  if (!value) {
    return null;
  }
  const { outcome } = value.evaluation;
  return (
    <WidgetShell>
      {value.key && (
        <Span className="font-medium">
          {t("keyTarget", {
            name: value.key.name,
            prefix: value.key.keyPrefix,
          })}
        </Span>
      )}
      {outcome.status === "ineligible" && (
        <Alert variant="destructive">
          {outcome.reason === "paymentRiskVerification"
            ? unlockTranslation
                .scopedT(locale)
                .t("status.widget.paymentRiskTitle")
            : t("unavailable")}
        </Alert>
      )}
      {outcome.status === "consumed" && (
        <Div className="flex flex-wrap gap-2">
          <Span>{t("reference")}</Span>
          <Span>{outcome.result.receipt.id}</Span>
        </Div>
      )}
    </WidgetShell>
  );
}
