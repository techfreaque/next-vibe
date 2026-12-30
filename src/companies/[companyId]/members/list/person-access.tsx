"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Switch } from "next-vibe/ui/components/switch";
import { P } from "next-vibe/ui/components/typography";
import { useRelatedEntityNavigation } from "next-vibe/unified-ui/_shared/related-entities";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { type JSX, useId, useRef, useState } from "react";

import type { WorkspaceCompany } from "../../../_shared/workspace-company";
import { CompanyMemberRole } from "../../../enum";
import { scopedTranslation as companyTranslation } from "../../../i18n";
import remove from "../[memberId]/remove/definition";
import { refreshCompanyMembers } from "../[memberId]/shared/refresh";
import invite from "../invite/definition";
import list from "./definition";
import { scopedTranslation } from "./i18n";

export function PersonAccess({
  company,
  person,
}: {
  company: WorkspaceCompany;
  person: { id: string; email: string };
}): JSX.Element {
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const locale = useWidgetLocale();
  const openRelated = useRelatedEntityNavigation();
  const { t } = scopedTranslation.scopedT(locale);
  const companyT = companyTranslation.scopedT(locale).t;
  const switchId = useId();
  const saving = useRef(false);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<boolean>();
  const [notice, setNotice] = useState<"granted" | "revoked" | "failed">();
  const read = useApiQuery({
    endpoint: list.GET,
    requestData: { userId: person.id },
    urlPathParams: { companyId: company.id },
    options: { staleTime: 0 },
    logger,
    user,
  });
  const member = read.data?.members.find(({ userId }) => userId === person.id);
  const booksOnly = member?.role === CompanyMemberRole.BOOKS_VIEWER;
  const broaderAccess = Boolean(member && !booksOnly);
  const canEdit =
    company.role === CompanyMemberRole.OWNER ||
    company.role === CompanyMemberRole.ADMIN;

  async function save(): Promise<void> {
    if (
      !canEdit ||
      draft === undefined ||
      draft === booksOnly ||
      broaderAccess ||
      saving.current
    ) {
      return;
    }
    saving.current = true;
    setBusy(true);
    setNotice(undefined);
    try {
      const companyId = company.id;
      const result = draft
        ? await apiClient.mutate(
            invite.POST,
            logger,
            user,
            {
              email: person.email,
              role: CompanyMemberRole.BOOKS_VIEWER,
              expectedUserId: person.id,
            },
            { companyId },
            locale,
          )
        : member &&
          (await apiClient.mutate(
            remove.POST,
            logger,
            user,
            { expectedRole: CompanyMemberRole.BOOKS_VIEWER },
            { companyId, memberId: member.id },
            locale,
          ));
      const refreshed = await read.refetch();
      const saved = refreshed.success
        ? refreshed.data.members.find(({ userId }) => userId === person.id)
        : undefined;
      if (
        result?.success &&
        refreshed.success &&
        (draft ? saved?.role === CompanyMemberRole.BOOKS_VIEWER : !saved)
      ) {
        setNotice(draft ? "granted" : "revoked");
        void refreshCompanyMembers(logger);
      } else {
        setNotice("failed");
      }
      setDraft(undefined);
    } catch {
      setNotice("failed");
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  return (
    <SectionGroup
      title={t("personAccess.title")}
      subtitle={company.name}
      wrapTitle
    >
      {!read.data ? (
        <Div className="flex flex-wrap items-center gap-2">
          <P className="text-sm text-muted-foreground" aria-live="polite">
            {t(
              read.response?.success === false
                ? "personAccess.loadFailed"
                : "personAccess.loading",
            )}
          </P>
          {read.response?.success === false && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void read.refetch()}
            >
              {t("personAccess.retry")}
            </Button>
          )}
        </Div>
      ) : (
        <>
          <Div className="flex items-center justify-between gap-4">
            <Div className="min-w-0">
              <Label htmlFor={switchId}>{t("personAccess.books")}</Label>
              <P className="text-sm text-muted-foreground">
                {t("personAccess.booksHint")}
              </P>
            </Div>
            <Switch
              id={switchId}
              aria-label={t("personAccess.books")}
              checked={draft ?? Boolean(member)}
              disabled={!canEdit || broaderAccess || busy}
              onCheckedChange={(checked) => {
                setNotice(undefined);
                setDraft(checked === booksOnly ? undefined : checked);
              }}
            />
          </Div>
          <Div className="flex items-center justify-between gap-4 border-t pt-2">
            <P className="text-sm">{t("personAccess.otherAreas")}</P>
            <P className="text-sm text-muted-foreground">
              {member && !booksOnly
                ? companyT(member.role)
                : t("personAccess.noAccess")}
            </P>
          </Div>
          {draft !== undefined && draft !== booksOnly && !broaderAccess && (
            <Button
              type="button"
              variant={draft ? "default" : "destructive"}
              disabled={busy}
              className="self-start"
              onClick={() => void save()}
            >
              {t(draft ? "personAccess.grant" : "personAccess.revoke")}
            </Button>
          )}
          {notice && (
            <P
              aria-live={notice === "failed" ? "assertive" : "polite"}
              className="text-sm [overflow-wrap:anywhere]"
            >
              {t(`personAccess.${notice}`, { email: person.email })}
            </P>
          )}
          <Button
            type="button"
            size="sm"
            variant={notice && notice !== "failed" ? "outline" : "ghost"}
            className="self-start"
            onClick={() =>
              openRelated(
                () =>
                  import("./definition").then(
                    ({ default: definitions }) => definitions.GET,
                  ),
                {
                  urlPathParams: { companyId: company.id },
                  data: member ? { search: person.email } : {},
                },
              )
            }
          >
            {t(
              notice === "granted"
                ? "personAccess.check"
                : notice === "revoked"
                  ? "personAccess.team"
                  : "personAccess.more",
            )}
          </Button>
        </>
      )}
    </SectionGroup>
  );
}
