"use client";

import { Button } from "next-vibe/ui/components/button";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { Textarea } from "next-vibe/ui/components/textarea";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  downloadFile,
  supportsTextFileDownload,
} from "next-vibe/ui/lib/download";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FileBox } from "next-vibe/unified-ui/widgets/form-fields/file-field/file-box";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useEffect, useState } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";

import reverseDefinition from "./[importId]/reverse/definition";
import applyDefinition from "./apply/definition";
import { OpeningBankBalance } from "./bank-balance-form";
import type definition from "./definition";
import {
  OPEN_ITEMS_TEMPLATE,
  type OpeningImportRecord,
  type OpeningPreview,
  type OpeningReceipt,
  TRIAL_BALANCE_TEMPLATE,
} from "./model";
import previewDefinition from "./preview/definition";
import { TrialBalanceEditor } from "./trial-balance-editor";
import { PreviewView, ReceiptView } from "./widget-parts";

/** The text of a table file; the first sheet of an Excel file as CSV. */
async function readTable(file: File): Promise<string> {
  if (!/\.xlsx?$/iu.test(file.name)) {
    return file.text();
  }
  const { read, utils } = await import("xlsx");
  const book = read(await file.arrayBuffer(), { type: "array" });
  const sheet = book.Sheets[book.SheetNames[0] ?? ""];
  return sheet ? utils.sheet_to_csv(sheet, { FS: ";", rawNumbers: false }) : "";
}

function TableInput({
  id,
  label,
  help,
  value,
  onChange,
  template,
  templateLabel,
  fileName,
}: {
  id: string;
  label: string;
  help: string;
  value: string;
  onChange: (value: string) => void;
  template: string;
  templateLabel: string;
  fileName: string;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  return (
    <Div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <P className="text-sm text-muted-foreground">{help}</P>
      <Textarea
        id={id}
        rows={8}
        className="font-mono text-xs"
        value={value}
        onChangeText={onChange}
        placeholder={template}
      />
      {supportsTextFileDownload && (
        <Div className="flex flex-wrap items-center gap-2">
          <FileBox
            id={`${id}-file`}
            accept=".csv,.txt,.json,.xlsx,.xls,text/csv,application/json"
            aria-label={t("file")}
            onFiles={([file]) => {
              if (file) {
                void readTable(file).then(onChange);
              }
            }}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => downloadFile(fileName, template, "text/csv")}
          >
            {templateLabel}
          </Button>
        </Div>
      )}
    </Div>
  );
}

function ImportHistory({
  imports,
  interactive,
  onReversed,
}: {
  imports: OpeningImportRecord[];
  interactive: boolean;
  onReversed: () => void;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const reverse = useApiMutation(reverseDefinition.POST, logger, user);
  const [confirming, setConfirming] = useState<string>();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string>();
  if (imports.length === 0) {
    return <P className="text-muted-foreground">{t("imports.empty")}</P>;
  }
  return (
    <Div className="flex flex-col gap-3">
      {imports.map((record) => (
        <Div
          key={record.importId}
          className="flex flex-col gap-2 rounded-lg border p-3"
        >
          <Div className="flex flex-wrap items-center gap-2">
            <StatusPill
              status={record.status}
              variant={record.status === "posted" ? "success" : "muted"}
              label={t(`status.${record.status}`)}
            />
            <P className="font-mono text-sm">{record.entryNumber}</P>
          </Div>
          <DetailGrid>
            <DetailField
              label={t("imports.goLive")}
              value={record.goLiveDate}
            />
            <DetailField
              label={t("imports.entry")}
              value={record.entryNumber}
            />
            {record.reversalEntryNumber && (
              <DetailField
                label={t("imports.reversal")}
                value={record.reversalEntryNumber}
              />
            )}
            <DetailField
              label={t("imports.documents")}
              value={`${record.invoiceCount} ${t("receipt.invoices")}, ${record.billCount} ${t("receipt.bills")}`}
            />
            <DetailField
              label={t("imports.debitTotal")}
              value={formatMoney(record.debitTotal, record.currency, locale)}
            />
            {record.differenceReason && (
              <DetailField
                label={t("imports.reason")}
                value={record.differenceReason}
              />
            )}
          </DetailGrid>
          {interactive && record.status === "posted" && (
            <Div className="flex flex-col gap-2">
              {confirming === record.importId ? (
                <>
                  <P className="text-sm">{t("reverseWarning")}</P>
                  {message && (
                    <P role="alert" className="text-sm text-destructive">
                      {message}
                    </P>
                  )}
                  <Div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="destructive"
                      disabled={pending}
                      onClick={async () => {
                        setPending(true);
                        setMessage(undefined);
                        try {
                          const response = await reverse.mutateAsync({
                            requestData: { confirmed: true },
                            urlPathParams: { importId: record.importId },
                          });
                          if (response.success) {
                            setConfirming(undefined);
                            onReversed();
                          } else {
                            setMessage(response.message);
                          }
                        } finally {
                          setPending(false);
                        }
                      }}
                    >
                      {t("reverseConfirm")}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={pending}
                      onClick={() => setConfirming(undefined)}
                    >
                      {t("cancel")}
                    </Button>
                  </Div>
                </>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  className="self-start"
                  onClick={() => {
                    setMessage(undefined);
                    setConfirming(record.importId);
                  }}
                >
                  {t("reverseTitle")}
                </Button>
              )}
            </Div>
          )}
        </Div>
      ))}
    </Div>
  );
}

export default function OpeningBalanceWidget({
  field: { children },
}: {
  field: typeof definition.GET.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const imports = useWidgetValue<typeof definition.GET>()?.imports;
  const mutations = useWidgetEndpointMutations();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const isInteractive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const interactive = isInteractive && !responseOnly;
  const workspaceCompany = useToolCompanyId();
  const formCompany = form.watch("companyId");
  const companyId = workspaceCompany ?? formCompany;
  useEffect(() => {
    if (interactive && workspaceCompany && formCompany !== workspaceCompany) {
      form.setValue("companyId", workspaceCompany, { shouldDirty: true });
    }
  }, [form, formCompany, interactive, workspaceCompany]);

  const previewMutation = useApiMutation(previewDefinition.POST, logger, user);
  const applyMutation = useApiMutation(applyDefinition.POST, logger, user);
  const [goLiveDate, setGoLiveDate] = useState("");
  const [fullImport, setFullImport] = useState(false);
  const [bankSaved, setBankSaved] = useState(false);
  const [trialBalance, setTrialBalance] = useState("");
  const [balanceMode, setBalanceMode] = useState<"editor" | "paste">("editor");
  const [openItems, setOpenItems] = useState("");
  const [acceptDifference, setAcceptDifference] = useState(false);
  const [differenceReason, setDifferenceReason] = useState("");
  const [preview, setPreview] = useState<OpeningPreview>();
  const [receipt, setReceipt] = useState<OpeningReceipt>();
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const input = companyId
    ? {
        companyId,
        goLiveDate: new Date(`${goLiveDate}T00:00:00.000Z`),
        trialBalance,
        openItems: openItems || undefined,
        acceptDifference,
        differenceReason: differenceReason || undefined,
      }
    : undefined;
  const reset = (): void => {
    setPreview(undefined);
    setReceipt(undefined);
    setBankSaved(false);
    setConfirming(false);
  };
  const edit =
    (setter: (value: string) => void) =>
    (value: string): void => {
      setter(value);
      reset();
    };

  const check = async (): Promise<void> => {
    if (!input || pending) {
      return;
    }
    setPending(true);
    setError(undefined);
    reset();
    try {
      const response = await previewMutation.mutateAsync({
        requestData: input,
      });
      if (response.success) {
        setPreview(response.data.preview);
      } else {
        setError(response.message);
      }
    } finally {
      setPending(false);
    }
  };
  const post = async (values = input, bankOnly = false): Promise<void> => {
    if (!values || pending) {
      return;
    }
    setPending(true);
    setError(undefined);
    try {
      const response = await applyMutation.mutateAsync({
        requestData: { ...values, confirmed: true },
      });
      if (response.success) {
        setReceipt(response.data.receipt);
        setBankSaved(bankOnly);
        setConfirming(false);
        void mutations?.read?.refetch();
      } else {
        setError(response.message);
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t(interactive && !fullImport ? "bank.title" : "title")}
        overrideTitle={interactive && !fullImport}
        subtitle={interactive && !fullImport ? undefined : t("description")}
      />
      <FormAlertWidget field={{}} />
      {interactive && !workspaceCompany && (
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={children.companyId}
        />
      )}
      {interactive && companyId && !fullImport && (
        <OpeningBankBalance
          key={companyId}
          companyId={companyId}
          pending={pending}
          saved={bankSaved}
          error={error}
          onSave={(date, table) =>
            post(
              {
                companyId,
                goLiveDate: date,
                trialBalance: table,
                openItems: undefined,
                acceptDifference: false,
                differenceReason: undefined,
              },
              true,
            )
          }
        />
      )}
      {interactive && companyId && (
        <Button
          type="button"
          variant="outline"
          className="min-h-11 max-w-full self-start whitespace-normal text-left"
          disabled={pending}
          onClick={() => {
            reset();
            setError(undefined);
            setFullImport(!fullImport);
          }}
        >
          {t(fullImport ? "bank.title" : "bank.fullImport")}
        </Button>
      )}
      {interactive && companyId && fullImport && (
        <SectionGroup
          title={t("previewTitle")}
          subtitle={t("previewDescription")}
        >
          <Div className="flex flex-col gap-4">
            <Div className="flex flex-col gap-2">
              <Label htmlFor="opening-go-live">{t("goLiveDate")}</Label>
              <P className="text-sm text-muted-foreground">{t("goLiveHelp")}</P>
              <Input
                id="opening-go-live"
                type="date"
                value={goLiveDate}
                onChangeText={edit(setGoLiveDate)}
              />
            </Div>
            <Div className="flex flex-col gap-2">
              <Div className="flex flex-wrap items-center justify-between gap-2">
                <Label>{t("trialBalance")}</Label>
                <Div className="flex gap-1 rounded-md border p-0.5">
                  <Button
                    type="button"
                    size="sm"
                    variant={balanceMode === "editor" ? "secondary" : "ghost"}
                    onClick={() => {
                      setBalanceMode("editor");
                      edit(setTrialBalance)("");
                    }}
                  >
                    {t("editor.manual")}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={balanceMode === "paste" ? "secondary" : "ghost"}
                    onClick={() => {
                      setBalanceMode("paste");
                      edit(setTrialBalance)("");
                    }}
                  >
                    {t("editor.paste")}
                  </Button>
                </Div>
              </Div>
              {balanceMode === "editor" ? (
                <TrialBalanceEditor
                  companyId={companyId}
                  onChange={edit(setTrialBalance)}
                />
              ) : (
                <TableInput
                  id="opening-trial-balance"
                  label={t("trialBalance")}
                  help={`${t("trialBalanceHelp")} ${t("template.help")}`}
                  value={trialBalance}
                  onChange={edit(setTrialBalance)}
                  template={TRIAL_BALANCE_TEMPLATE}
                  templateLabel={t("template.trialBalance")}
                  fileName="trial-balance.csv"
                />
              )}
            </Div>
            <TableInput
              id="opening-open-items"
              label={t("openItems")}
              help={`${t("openItemsHelp")} ${t("template.help")}`}
              value={openItems}
              onChange={edit(setOpenItems)}
              template={OPEN_ITEMS_TEMPLATE}
              templateLabel={t("template.openItems")}
              fileName="open-items.csv"
            />
            <Div className="flex items-start gap-2">
              <Checkbox
                id="opening-accept-difference"
                checked={acceptDifference}
                onCheckedChange={(checked) => {
                  setAcceptDifference(checked);
                  reset();
                }}
              />
              <Div className="flex flex-col gap-1">
                <Label htmlFor="opening-accept-difference">
                  {t("acceptDifference")}
                </Label>
                <P className="text-sm text-muted-foreground">
                  {t("acceptDifferenceHelp")}
                </P>
              </Div>
            </Div>
            {acceptDifference && (
              <Div className="flex flex-col gap-2">
                <Label htmlFor="opening-difference-reason">
                  {t("differenceReason")}
                </Label>
                <Input
                  id="opening-difference-reason"
                  value={differenceReason}
                  onChangeText={edit(setDifferenceReason)}
                />
              </Div>
            )}
            {error && (
              <P role="alert" className="text-destructive">
                {error}
              </P>
            )}
            <Button
              type="button"
              className="self-start"
              disabled={pending || !goLiveDate || !trialBalance.trim()}
              onClick={() => void check()}
            >
              {t("check")}
            </Button>
          </Div>
        </SectionGroup>
      )}
      {preview && <PreviewView preview={preview} />}
      {receipt && !bankSaved && <ReceiptView receipt={receipt} />}
      {interactive &&
        preview &&
        !receipt &&
        (preview.ready || preview.alreadyApplied) && (
          <Div className="flex flex-col gap-2">
            {confirming ? (
              <>
                <P>{t("applyDescription")}</P>
                <Div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    disabled={pending}
                    onClick={() => void post()}
                  >
                    {t("confirm")}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={pending}
                    onClick={() => setConfirming(false)}
                  >
                    {t("cancel")}
                  </Button>
                </Div>
              </>
            ) : (
              <Button
                type="button"
                className="self-start"
                onClick={() => setConfirming(true)}
              >
                {t("applyTitle")}
              </Button>
            )}
          </Div>
        )}
      <SectionGroup
        title={t("imports.label")}
        collapsible
        defaultOpen={fullImport}
      >
        <ImportHistory
          imports={imports ?? []}
          interactive={interactive}
          onReversed={() => {
            reset();
            void mutations?.read?.refetch();
          }}
        />
      </SectionGroup>
    </WidgetShell>
  );
}
