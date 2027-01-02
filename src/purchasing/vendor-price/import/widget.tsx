"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ListItem } from "next-vibe/ui/components/list-item";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { supportsTextFileDownload } from "next-vibe/ui/lib/download";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useState } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { FileDropArea } from "@/finance/file-drop-area";

import type definition from "./definition";
import type { DatanormImportResponseOutput } from "./definition";
import {
  MAX_IMPORT_BYTES,
  MAX_IMPORT_FILES,
  MAX_IMPORT_UNPACKED_BYTES,
} from "./model";

/** A catalogue is plain text and shrinks to a fraction on its way. */
const packFile = (file: File): Promise<Blob> =>
  new Response(file.stream().pipeThrough(new CompressionStream("gzip"))).blob();

/** Base64 of a file. */
const readFile = (file: Blob): Promise<string | undefined> =>
  new Promise((resolve) => {
    const reader = new FileReader();
    reader.addEventListener("loadend", () =>
      resolve(
        typeof reader.result === "string"
          ? reader.result.split(",")[1]
          : undefined,
      ),
    );
    reader.readAsDataURL(file);
  });

export function DatanormImportWidget({
  field,
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const response = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const onSubmit = useWidgetOnSubmit();
  const submitting = useWidgetIsSubmitting() === true;
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const toolCompanyId = useToolCompanyId();
  const companyId = form.watch("companyId");
  const vendorId = form.watch("vendorId");
  const files = form.watch("files");
  const [tooLarge, setTooLarge] = useState(false);

  const submit = (enter: boolean): void => {
    form.setValue("enter", enter, { shouldDirty: true });
    onSubmit?.();
  };
  const pick = async (picked: File[]): Promise<void> => {
    if (picked.length === 0 || submitting) {
      return;
    }
    const fits =
      picked.length <= MAX_IMPORT_FILES &&
      picked.reduce((sum, file) => sum + file.size, 0) <=
        MAX_IMPORT_UNPACKED_BYTES;
    const packed = fits ? await Promise.all(picked.map(packFile)) : [];
    const tooBig =
      !fits ||
      packed.reduce((sum, blob) => sum + blob.size, 0) > MAX_IMPORT_BYTES;
    setTooLarge(tooBig);
    if (tooBig) {
      return;
    }
    const read = await Promise.all(
      picked.map(async (file, index) => ({
        filename: file.name.slice(0, 200),
        file: (await readFile(packed[index] ?? file)) ?? "",
      })),
    );
    form.setValue("files", read, { shouldDirty: true });
    submit(false);
  };
  const showPrices = (): void => {
    void import("../list/definition").then((module) =>
      navigation.push(module.default.GET, {
        data: { companyId, vendorId },
      }),
    );
  };

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("datanorm.title")}
        subtitle={t("datanorm.description")}
      />
      {interactive && !toolCompanyId && (
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={field.children.companyId}
        />
      )}
      {interactive && !response?.entered && (
        <EntityPickerFieldWidget
          fieldName="vendorId"
          field={field.children.vendorId}
          listData={companyId ? { companyId } : undefined}
        />
      )}
      {interactive &&
        vendorId &&
        !response?.entered &&
        (supportsTextFileDownload ? (
          <FileDropArea
            accept=".001,.002,.003,.004,.005,.rab,.wrg,.txt,.dat"
            chooseLabel={t("datanorm.choose")}
            replaceLabel={t("datanorm.other")}
            hint={t("datanorm.files.description")}
            fileName={files?.map(({ filename }) => filename).join(", ")}
            error={tooLarge ? t("datanorm.errors.tooLarge") : undefined}
            disabled={submitting}
            onFiles={(picked) => void pick(picked)}
          />
        ) : (
          <P>{t("datanorm.files.description")}</P>
        ))}
      <FormAlertWidget field={{}} />
      {response && (
        <Result
          result={response}
          interactive={interactive}
          submitting={submitting}
          onEnter={() => submit(true)}
          onShow={showPrices}
        />
      )}
    </WidgetShell>
  );
}

function Result({
  result,
  interactive,
  submitting,
  onEnter,
  onShow,
}: {
  result: DatanormImportResponseOutput;
  interactive: boolean;
  submitting: boolean;
  onEnter: () => void;
  onShow: () => void;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const { entered, rows, currency } = result;
  const changes =
    result.newCount +
    result.updatedCount +
    result.archivedCount +
    result.tierCount +
    result.renumberedCount;
  const price = (value: number | null): string =>
    value === null ? "" : formatMoney(value, currency, locale);
  const counts = [
    ["datanorm.changeNew", result.newCount],
    ["datanorm.changePrice", result.updatedCount],
    ["datanorm.changeSame", result.unchangedCount],
    ["datanorm.changeArchived", result.archivedCount],
    ["datanorm.changeNumber", result.renumberedCount],
    ["datanorm.tiers", result.tierCount],
    ["datanorm.categories", result.categoryCount],
  ] as const;
  const numberOf = (row: (typeof rows)[number]): string =>
    row.oldNumber ? `${row.oldNumber} → ${row.number}` : row.number;
  const notes = [
    result.charsets.length > 0 &&
      t("datanorm.noteCharset", {
        charset: result.charsets
          .map((charset) => t(`datanorm.charsets.${charset}`))
          .join(", "),
      }),
    result.withoutDiscountCount > 0 &&
      t("datanorm.noteDiscount", {
        count: result.withoutDiscountCount,
        groups: result.missingDiscountGroups.join(", ") || "-",
      }),
    result.withoutListPriceCount > 0 &&
      t("datanorm.noteListPrice", { count: result.withoutListPriceCount }),
    result.withoutPriceCount > 0 &&
      t("datanorm.notePrice", { count: result.withoutPriceCount }),
    result.unknownCount > 0 &&
      t("datanorm.noteUnknown", { count: result.unknownCount }),
    result.unreadableCount > 0 &&
      t("datanorm.noteUnreadable", {
        count: result.unreadableCount,
        lines: result.unreadable.join(", "),
      }),
    result.updatedCount > 0 && t("datanorm.noteKept"),
  ].filter((note) => typeof note === "string");

  return (
    <>
      {entered && (
        <Div className="flex flex-wrap items-center gap-3">
          <P className="font-medium">{t("datanorm.done")}</P>
          {interactive && (
            <Button type="button" onClick={onShow}>
              {t("datanorm.show")}
            </Button>
          )}
        </Div>
      )}
      <SectionGroup title={t(entered ? "datanorm.summary" : "datanorm.check")}>
        <Div className="flex flex-col gap-2 text-sm">
          <P className="font-medium">
            {counts
              .filter(([, count]) => count > 0)
              .map(([key, count]) => `${t(key)}: ${count}`)
              .join(" · ") || t("datanorm.nothing")}
          </P>
          {notes.map((note) => (
            <P key={note} className="text-muted-foreground">
              {note}
            </P>
          ))}
        </Div>
      </SectionGroup>
      {interactive && !entered && changes > 0 && (
        <Button
          type="button"
          className="self-start"
          disabled={submitting}
          onClick={onEnter}
        >
          {t(submitting ? "datanorm.entering" : "datanorm.import")}
        </Button>
      )}
      {rows.length > 0 && (
        <SectionGroup
          title={`${t("datanorm.articles")}: ${result.articleCount}`}
        >
          <Div className="flex flex-col gap-3">
            <RecordTable
              label={t("datanorm.articles")}
              compact={
                <Div className="flex flex-col gap-2">
                  {rows.map((row) => (
                    <ListItem
                      key={row.number}
                      title={row.name}
                      wrapSubtitle
                      subtitle={`${numberOf(row)} · ${t(`datanorm.${row.change}`)}`}
                      trailing={price(row.price)}
                    />
                  ))}
                </Div>
              }
              columns={[
                { id: "number", label: t("fields.vendorProductCode.label") },
                { id: "name", label: t("fields.vendorProductName.label") },
                { id: "unit", label: t("datanorm.unit") },
                { id: "list", label: t("datanorm.listPrice"), numeric: true },
                { id: "price", label: t("datanorm.yourPrice"), numeric: true },
                { id: "change", label: t("datanorm.change") },
              ]}
              rows={rows.map((row) => ({
                id: row.number,
                cells: {
                  number: numberOf(row),
                  name: row.name,
                  unit: row.unit,
                  list: price(row.listPrice),
                  price: price(row.price),
                  change: t(`datanorm.${row.change}`),
                },
              }))}
            />
            {result.articleCount > rows.length && (
              <P className="text-sm text-muted-foreground">
                {t("datanorm.more", { count: rows.length })}
              </P>
            )}
          </Div>
        </SectionGroup>
      )}
    </>
  );
}
