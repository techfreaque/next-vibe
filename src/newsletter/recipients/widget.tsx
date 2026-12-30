"use client";

import { formatLanguageDisplayName } from "next-vibe/core/i18n/core/display-names";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Input } from "next-vibe/ui/components/input";
import { ListItem } from "next-vibe/ui/components/list-item";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { PaginationWidget } from "next-vibe/unified-ui/widgets/containers/pagination/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import type definition from "./definition";
import type { NewsletterRecipientsOutput } from "./definition";
import { scopedTranslation } from "./i18n";

export function NewsletterRecipientsWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.GET>();
  const search = form.watch("search") ?? "";
  const number = new Intl.NumberFormat(toIntlLocale(locale));

  return (
    <WidgetShell>
      <WidgetHeader
        size="page"
        title={t("title")}
        subtitle={t("description")}
      />
      <Div className="flex w-full max-w-3xl flex-col gap-3">
        <FormAlertWidget field={{}} />
        <NewsletterRecipientSearch
          search={search}
          locale={locale}
          onSearch={(value) => {
            form.setValue("search", value);
            form.setValue("paginationInfo.page", 1);
          }}
        />
        {!data && <LoadingBlock message={t("loading")} />}
        {data && (
          <>
            <Div className="text-sm text-muted-foreground" aria-live="polite">
              {search
                ? t("matches", {
                    matches: number.format(data.paginationInfo.totalCount),
                    total: number.format(data.audience),
                  })
                : t("total", { total: number.format(data.audience) })}
            </Div>
            {data.recipients.length === 0 && (
              <EmptyBlock title={t(search ? "noMatches" : "empty")} />
            )}
            <NewsletterRecipientRows data={data} locale={locale} />
            {data.paginationInfo.pageCount > 1 && (
              <PaginationWidget
                fieldName="paginationInfo"
                field={{
                  ...field.children.paginationInfo,
                  value: data.paginationInfo,
                }}
              />
            )}
          </>
        )}
      </Div>
    </WidgetShell>
  );
}

type RecipientLocale = ReturnType<typeof useWidgetLocale>;

export function NewsletterRecipientSearch({
  search,
  locale,
  onSearch,
}: {
  search: string;
  locale: RecipientLocale;
  onSearch: (value: string) => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Input
      aria-label={t("search")}
      placeholder={t("search")}
      maxLength={254}
      value={search}
      onChange={(event) => onSearch(event.target.value)}
    />
  );
}

export function NewsletterRecipientRows({
  data,
  locale,
  selection,
}: {
  data: NewsletterRecipientsOutput;
  locale: RecipientLocale;
  selection?: {
    emails: ReadonlySet<string>;
    toggle: (email: string, checked: boolean) => void;
  };
}): JSX.Element {
  return (
    <>
      {data.recipients.map(({ email, language }) => (
        <ListItem
          key={email}
          title={email}
          wrapTitle
          className="[overflow-wrap:anywhere]"
          subtitle={formatLanguageDisplayName(language, locale)}
          avatar={
            selection && (
              <Checkbox
                aria-label={email}
                checked={selection.emails.has(email)}
                onCheckedChange={(checked) => selection.toggle(email, checked)}
              />
            )
          }
        />
      ))}
    </>
  );
}
