"use client";

import {
  type AppActions,
  isModuleCard,
} from "next-vibe/help-tool/apps/actions";
import type {
  AppCard,
  AppsResponse,
} from "next-vibe/help-tool/apps/definition";
import { scopedTranslation as appsTranslation } from "next-vibe/help-tool/apps/i18n";
import { isAlwaysThere } from "next-vibe/help-tool/apps/sets";
import type { AppsChoice } from "next-vibe/help-tool/apps/view";
import { Apps } from "next-vibe/help-tool/apps/widget";
import { LauncherLink } from "next-vibe/help-tool/shell/launcher";
import type { ToolsLauncherOptions } from "next-vibe/help-tool/shell/launcher-context";
import { Button } from "next-vibe/ui/components/button";
import { Div, type DivRefObject } from "next-vibe/ui/components/div";
import { Check } from "next-vibe/ui/components/icons/Check";
import { Li } from "next-vibe/ui/components/li";
import { Link } from "next-vibe/ui/components/link";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Ol } from "next-vibe/ui/components/ol";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { H1, H2, P } from "next-vibe/ui/components/typography";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { getLocalItem, setLocalItem } from "next-vibe/ui/lib/storage";
import { withAddressState } from "next-vibe/unified-ui/_shared/address-state";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import { useAddressState } from "next-vibe/unified-ui/hooks/use-address-state";
import { type JSX, useCallback, useEffect, useRef, useState } from "react";

import bankEntry from "@/chart-of-accounts/journal/[entryId]/get/definition";
import openingBalance from "@/finance/opening-balance/definition";
import inventoryDashboard from "@/inventory/dashboard/definition";

import { useWorkspaceCompany } from "../_shared/workspace-company-context";
import companyDetail from "../[companyId]/get/definition";
import { BankStep } from "./bank-step";
import { CompanyStep } from "./company-step";
import { FirstDayMore, firstDayToolHref } from "./controls";
import { scopedTranslation } from "./i18n/index";
import { FirstInvoiceDraft, FirstInvoiceReceipt } from "./invoice-step";
import {
  type FirstDayProgress,
  firstDayStep,
  readFirstDayProgress,
} from "./progress";
import { StockStep } from "./stock-step";

/** Takes the choice of apps out of the address once it is made. */
const noChoice = { q: undefined, set: undefined, pick: undefined };

/** A guide saves what a person sees, nothing for everyone. */
function offered({ key, state }: AppCard): boolean {
  return state !== "off" && !isModuleCard(key);
}

const steps = ["company", "apps", "bankStock", "invoice"] as const;

export function FirstDayLauncher({
  launcher,
  locale,
  user,
  platform,
  onCompanyScope,
}: ToolsLauncherOptions): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: appsT } = appsTranslation.scopedT(locale);
  const logger = useLogger();
  const workspace = useWorkspaceCompany();
  const storageKey = `shop-first-day:${user.id}`;
  const last = useRef<FirstDayProgress>({});
  const [progress, setProgress] = useState<FirstDayProgress>({});
  const [loaded, setLoaded] = useState(false);
  const address = useAddressState();
  const guide = address.get("guide");
  const open = guide !== undefined;
  const editApps = guide === "apps";
  const focusHeading = useCallback((element: DivRefObject | null): void => {
    element?.focus?.();
  }, []);

  useEffect(() => {
    const saved = readFirstDayProgress(getLocalItem(storageKey, logger));
    last.current = saved;
    // oxlint-disable-next-line react/set-state-in-effect -- Read the browser-only checkpoint after hydration.
    setProgress(saved);
    setLoaded(true);
  }, [logger, storageKey]);

  const update = (values: Partial<FirstDayProgress>): void => {
    const next = { ...last.current, ...values };
    last.current = next;
    setLocalItem(storageKey, JSON.stringify(next), logger);
    setProgress(next);
  };
  const company = progress.company;
  const step = firstDayStep(progress);
  const activeStep = editApps ? 1 : step;
  const currency =
    workspace?.companies.find(({ id }) => id === company?.id)?.currency ??
    "EUR";

  const guidedCompanyId = open ? company?.id : undefined;

  useEffect(() => {
    onCompanyScope(guidedCompanyId);
    return (): void => onCompanyScope(undefined);
  }, [guidedCompanyId, onCompanyScope]);

  const startAnother = (): void => {
    last.current = {};
    setProgress({});
    setLocalItem(storageKey, "{}", logger);
    address.set({ guide: "open" }, { replace: true });
  };

  const leave = (): void => address.set({ ...noChoice, guide: undefined });
  const endAppsChoice = (): void =>
    address.set({ ...noChoice, guide: "open" }, { replace: true });
  const appsChoice = (data: AppsResponse, actions: AppActions): AppsChoice => {
    return {
      offered,
      initial: data.apps
        .filter(({ state }) => state === "mine")
        .map(({ key }) => key),
      always: data.apps
        .filter(({ key }) => isAlwaysThere(key))
        .map(({ key }) => key),
      sets: progress.appsSaved ? undefined : ["shop"],
      submitLabel: appsT("save"),
      onSave: async (marked) => {
        const saved = await actions.show(
          data.apps
            .filter(offered)
            .map((app) => ({ key: app.key, hidden: !marked.includes(app) })),
        );
        if (saved) {
          update({ appsSaved: true });
          endAppsChoice();
        }
      },
      secondary: editApps
        ? { label: appsT("cancel"), onClick: endAppsChoice }
        : undefined,
    };
  };
  const savedSetup = company
    ? t("savedSetup", { name: company.name })
    : undefined;

  if (open && !loaded) {
    return <LoadingBlock />;
  }
  if (!open) {
    const openGuide = (): void => address.set({ guide: "open" });
    // Only a company that has booked nothing yet is asked to set up first.
    if (workspace?.active?.hasRecords !== false || progress.bank) {
      const finished = company ? step === 4 : workspace?.active?.hasRecords;
      return launcher({
        guide:
          loaded && !finished
            ? {
                icon: "sun",
                label: t("title"),
                href: `/${locale}/tools?${withAddressState(new URLSearchParams(), { guide: "open" }).toString()}`,
                onOpen: openGuide,
              }
            : undefined,
      });
    }
    const notice = (
      <Div className="flex flex-wrap items-center gap-x-3 px-1.5 text-sm text-muted-foreground">
        <P>{t("title")}</P>
        <LauncherLink disabled={!loaded} title={savedSetup} onClick={openGuide}>
          {t(company ? "resume" : "start")}
        </LauncherLink>
      </Div>
    );
    return launcher({ notice });
  }

  return (
    <Div
      data-start-page=""
      className="min-h-full shrink-0 bg-muted/30 px-3 py-5 sm:px-6 sm:py-8"
    >
      <Div className="mx-auto flex max-w-4xl flex-col gap-4">
        <Div className="flex flex-wrap items-start justify-between gap-2">
          <Div>
            <H1 className="m-0 text-2xl lg:text-3xl">{t("title")}</H1>
            {company && (
              <P className="text-sm text-muted-foreground">{company.name}</P>
            )}
          </Div>
          <Button type="button" variant="outline" onClick={leave}>
            {t("leave")}
          </Button>
        </Div>
        <Ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {steps.map((key, index) => (
            <Li
              key={key}
              aria-current={index === activeStep ? "step" : undefined}
              className="flex min-w-0 items-center gap-2 rounded-md border bg-card px-2.5 py-2 text-sm aria-[current=step]:border-primary aria-[current=step]:font-semibold"
            >
              <Span className="grid size-6 shrink-0 place-items-center rounded-full bg-muted text-xs">
                {index < step ? (
                  <Check className="size-4" aria-label={t("done")} />
                ) : (
                  index + 1
                )}
              </Span>
              {t(`steps.${key}`)}
            </Li>
          ))}
        </Ol>
        <Div className="flex min-w-0 flex-col gap-4 rounded-lg border bg-card p-4 sm:p-6">
          <Div
            key={activeStep}
            ref={focusHeading}
            tabIndex={-1}
            className="outline-none"
          >
            <H2 className="m-0 border-none p-0 text-lg">
              {activeStep === 4
                ? t("finished")
                : t(`steps.${steps[activeStep] ?? "company"}`)}
            </H2>
          </Div>
          {activeStep === 0 && (
            <CompanyStep
              locale={locale}
              user={user}
              progress={progress}
              update={update}
            />
          )}
          {company && activeStep === 1 && (
            <>
              <ResultBanner
                variant="success"
                title={t("companySaved", { name: company.name })}
              >
                <Button size="sm" variant="outline" asChild>
                  <Link
                    href={firstDayToolHref(locale, companyDetail.GET, {
                      companyId: company.id,
                    })}
                  >
                    {t("openCompany")}
                  </Link>
                </Button>
              </ResultBanner>
              <Apps choice={appsChoice} />
            </>
          )}
          {company && activeStep === 2 && (
            <>
              {!progress.bank ? (
                <>
                  <P className="text-sm text-muted-foreground">
                    {t("appsSaved")}
                  </P>
                  <H2 className="m-0 border-none p-0 text-base">{t("bank")}</H2>
                  <BankStep
                    company={company}
                    locale={locale}
                    user={user}
                    progress={progress}
                    update={update}
                  />
                </>
              ) : (
                <>
                  <ResultBanner
                    variant="success"
                    title={t("bankSaved", {
                      amount: formatMoney(
                        progress.bank.amount,
                        currency,
                        locale,
                      ),
                    })}
                  >
                    <Button size="sm" variant="outline" asChild>
                      <Link
                        href={
                          progress.bank.entryId
                            ? firstDayToolHref(locale, bankEntry.GET, {
                                entryId: progress.bank.entryId,
                              })
                            : firstDayToolHref(locale, openingBalance.GET, {
                                companyId: company.id,
                              })
                        }
                      >
                        {t("openBank")}
                      </Link>
                    </Button>
                  </ResultBanner>
                  <H2 className="m-0 border-none p-0 text-base">
                    {t("stock")}
                  </H2>
                  <StockStep
                    company={company}
                    currency={currency}
                    locale={locale}
                    user={user}
                    progress={progress}
                    update={update}
                  />
                </>
              )}
            </>
          )}
          {company &&
            activeStep >= 3 &&
            (progress.invoiceId ? (
              <FirstInvoiceReceipt
                invoiceId={progress.invoiceId}
                onOpenIssued={leave}
                locale={locale}
                user={user}
                progress={progress}
                update={update}
              />
            ) : (
              <FirstInvoiceDraft
                companyId={company.id}
                platform={platform}
                locale={locale}
                user={user}
                progress={progress}
                update={update}
              />
            ))}
          {company && activeStep >= 2 && (
            <FirstDayMore label={t("setupLinks")}>
              <Button variant="outline" asChild>
                <Link
                  href={firstDayToolHref(locale, companyDetail.GET, {
                    companyId: company.id,
                  })}
                >
                  {t("openCompany")}
                </Link>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => address.set({ guide: "apps" })}
              >
                {t("steps.apps")}
              </Button>
              {activeStep === 4 && (
                <Button type="button" variant="outline" onClick={startAnother}>
                  {t("newShop")}
                </Button>
              )}
              {activeStep > 2 && (
                <>
                  <Button variant="outline" asChild>
                    <Link
                      href={firstDayToolHref(locale, openingBalance.GET, {
                        companyId: company.id,
                      })}
                    >
                      {t("openBank")}
                    </Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link
                      href={firstDayToolHref(locale, inventoryDashboard.GET, {
                        companyId: company.id,
                      })}
                    >
                      {t("openStock")}
                    </Link>
                  </Button>
                </>
              )}
            </FirstDayMore>
          )}
        </Div>
      </Div>
    </Div>
  );
}
