"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { ExternalLink } from "next-vibe/ui/components/link";
import { ProgressBlock } from "next-vibe/ui/components/progress-block";
import { Span } from "next-vibe/ui/components/span";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FileFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/file-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useState } from "react";

import { scopedTranslation as canonTranslation } from "../canon/i18n";
import { STORY_IMPORT_ESTIMATED_CREDITS } from "./constants";
import type definition from "./definition";
import { scopedTranslation } from "./i18n";
import type { StoryImport } from "./model";

type Get = typeof definition.GET;
type Post = typeof definition.POST;
type Patch = typeof definition.PATCH;

function ImportProgress({ file }: { file: StoryImport }): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  return (
    <Div className="flex flex-col gap-1">
      <Span className="break-words font-medium">{file.name}</Span>
      <ProgressBlock
        value={file.indexed}
        max={file.total}
        label={t("ui.progress", { indexed: file.indexed, total: file.total })}
      />
      <Span className="text-sm text-muted-foreground">
        {t("ui.estimate", { credits: file.estimatedCredits })}
      </Span>
    </Div>
  );
}

export function StoryImportOverview(): JSX.Element {
  const t = useWidgetTranslation<Get>();
  const locale = useWidgetLocale();
  const { t: tCanon } = canonTranslation.scopedT(locale);
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<Get>();
  const data = useWidgetValue<Get>();
  const responseOnly = useWidgetResponseOnly();
  const folderId = form.watch("subFolderId");
  const fileId = form.watch("fileId");
  const page = form.watch("page") || 1;
  const query = form.watch("query");
  const [search, setSearch] = useState(query ?? "");
  const selected = data?.files.find((file) => file.fileId === fileId);

  async function openSource(id: string): Promise<void> {
    const { default: endpoints } = await import("./definition");
    navigation.push(endpoints.GET, {
      urlPathParams: { subFolderId: folderId },
      data: { fileId: id, page: 1 },
    });
  }

  return (
    <WidgetShell>
      <FormAlertWidget field={{}} />
      {!responseOnly && (
        <Div className="flex flex-wrap gap-2">
          {navigation.canGoBack && (
            <Button
              type="button"
              variant="outline"
              onClick={() => navigation.pop()}
            >
              {t("ui.back")}
            </Button>
          )}
          {data?.canManage && folderId && !fileId && (
            <Button
              type="button"
              onClick={async () => {
                const { default: endpoints } = await import("./definition");
                navigation.push(endpoints.POST, {
                  urlPathParams: { subFolderId: folderId },
                });
              }}
            >
              {t("ui.upload")}
            </Button>
          )}
        </Div>
      )}

      {!responseOnly && !fileId && !!data?.files.length && (
        <Div className="flex flex-wrap gap-2">
          <Input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label={t("fields.query")}
            placeholder={t("fields.query")}
            maxLength={220}
            className="flex-1"
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              form.setValue("page", 1, { shouldDirty: true });
              form.setValue("query", search.trim(), { shouldDirty: true });
            }}
          >
            {t("ui.search")}
          </Button>
        </Div>
      )}

      {selected && (
        <Div className="flex flex-col gap-3">
          <ImportProgress file={selected} />
          {!responseOnly && (
            <Div className="flex flex-wrap items-center gap-2">
              <ExternalLink
                className="text-sm text-primary underline"
                href={`/api/${locale}/vibe/agent/chat/folders/subfolders/${folderId}/project/import?download=true&fileId=${selected.fileId}`}
                download={selected.name}
              >
                {t("ui.download")}
              </ExternalLink>
              {data?.canManage && selected.indexed < selected.total && (
                <Button
                  type="button"
                  size="sm"
                  onClick={async () => {
                    const { default: endpoints } = await import("./definition");
                    navigation.push(endpoints.PATCH, {
                      urlPathParams: { subFolderId: folderId },
                      data: {
                        fileId: selected.fileId,
                        indexed: selected.indexed,
                      },
                    });
                  }}
                >
                  {t("ui.continue")}
                </Button>
              )}
            </Div>
          )}
        </Div>
      )}

      {!fileId &&
        !query &&
        data?.files.map((file) => (
          <Div
            className="flex flex-col gap-2 rounded-lg border p-3"
            key={file.fileId}
          >
            <ImportProgress file={file} />
            {!responseOnly && (
              <Button
                type="button"
                variant="outline"
                className="self-start"
                onClick={() => void openSource(file.fileId)}
              >
                {t("ui.open")}
              </Button>
            )}
          </Div>
        ))}

      {!fileId && data?.files.length === 0 && (
        <Span className="text-sm text-muted-foreground">{t("ui.empty")}</Span>
      )}

      {selected && selected.indexed > 0 && (
        <Div className="flex flex-col gap-2">
          <Span className="font-semibold">{t("ui.suggestions")}</Span>
          {data?.suggestions.length === 0 && (
            <Span className="text-sm text-muted-foreground">
              {t("ui.noSuggestions")}
            </Span>
          )}
          {data?.suggestions.map(({ kind, key, before, after, source }) => (
            <Div
              key={`${source.ordinal}-${source.startLine}-${kind}-${key}`}
              className="flex flex-col gap-1 rounded-lg border p-3"
            >
              <Span className="text-sm font-medium">
                {tCanon("ui.labelWithDetail", {
                  label: tCanon(kind),
                  detail: key,
                })}
              </Span>
              {before !== null && (
                <Span className="text-sm">
                  {t("ui.current", { value: before })}
                </Span>
              )}
              <Span className="text-sm">
                {t("ui.proposed", { value: after ?? "" })}
              </Span>
              <Span className="text-xs text-muted-foreground">
                {source.section && `${source.section} · `}
                {t("ui.lines", {
                  first: source.startLine,
                  last: source.endLine,
                })}
              </Span>
              <Span className="break-words text-sm italic">{source.text}</Span>
            </Div>
          ))}
        </Div>
      )}

      {!!data?.passages.length && (
        <Div className="flex flex-col gap-2">
          <Span className="font-semibold">{t("ui.passages")}</Span>
          {data.passages.map((passage) => (
            <Div
              key={`${passage.fileId}-${passage.ordinal}`}
              className="flex flex-col gap-1 rounded-lg border p-3"
            >
              <Span className="text-sm font-medium">
                {passage.path.split("/").at(-1)}
                {passage.section && ` · ${passage.section}`}
              </Span>
              <Span className="text-xs text-muted-foreground">
                {t("ui.lines", {
                  first: passage.startLine,
                  last: passage.endLine,
                })}
              </Span>
              <Span className="whitespace-pre-wrap break-words text-sm">
                {passage.text}
              </Span>
              {query && !responseOnly && (
                <Button
                  type="button"
                  variant="outline"
                  className="self-start"
                  onClick={() => void openSource(passage.fileId)}
                >
                  {t("ui.open")}
                </Button>
              )}
            </Div>
          ))}
        </Div>
      )}
      {!!query && data?.passages.length === 0 && (
        <Span className="text-sm text-muted-foreground">
          {t("ui.noMatches")}
        </Span>
      )}
      {!responseOnly && data && (page > 1 || data.nextPage) && (
        <Div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={page === 1}
            onClick={() =>
              form.setValue("page", page - 1, { shouldDirty: true })
            }
          >
            {t("ui.previous")}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={!data.nextPage}
            onClick={() =>
              form.setValue("page", page + 1, { shouldDirty: true })
            }
          >
            {t("ui.next")}
          </Button>
        </Div>
      )}
    </WidgetShell>
  );
}

export function StoryImportUpload({
  field: { children },
}: {
  field: Post["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<Post>();
  const form = useWidgetForm<Post>();
  const navigation = useWidgetNavigation();
  const result = useWidgetValue<Post>();
  const responseOnly = useWidgetResponseOnly();
  const subFolderId = form.watch("subFolderId");
  return (
    <WidgetShell>
      <FormAlertWidget field={{}} />
      {!responseOnly && <NavigateButtonWidget field={children.back} />}
      {result?.file ? (
        <Div className="flex flex-col gap-3">
          {result.duplicate && (
            <Span className="text-sm">{t("ui.duplicate")}</Span>
          )}
          <ImportProgress file={result.file} />
          {!responseOnly && (
            <Button
              type="button"
              className="self-start"
              onClick={async () => {
                const { default: endpoints } = await import("./definition");
                navigation.push(endpoints.GET, {
                  urlPathParams: { subFolderId },
                  data: { fileId: result.file.fileId, page: 1 },
                });
              }}
            >
              {t("ui.open")}
            </Button>
          )}
        </Div>
      ) : (
        !responseOnly && (
          <Div className="flex flex-col gap-4">
            <Span className="text-sm text-muted-foreground">
              {t("uploadDescription")}
            </Span>
            <Span className="text-sm">
              {t("ui.estimate", { credits: STORY_IMPORT_ESTIMATED_CREDITS })}
            </Span>
            <FileFieldWidget
              field={children.attachment}
              fieldName="attachment"
              onFileName={(name) =>
                form.setValue("name", name, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
            />
            <TextFieldWidget field={children.name} fieldName="name" />
            <SubmitButtonWidget<Post> field={children.submit} />
          </Div>
        )
      )}
    </WidgetShell>
  );
}

export function StoryImportAdvance({
  field: { children },
}: {
  field: Patch["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<Patch>();
  const form = useWidgetForm<Patch>();
  const result = useWidgetValue<Patch>();
  const responseOnly = useWidgetResponseOnly();
  const indexed = result?.file?.indexed;
  useEffect(() => {
    if (indexed !== undefined && !responseOnly) {
      form.setValue("indexed", indexed);
    }
  }, [form, indexed, responseOnly]);

  return (
    <WidgetShell>
      <FormAlertWidget field={{}} />
      {!responseOnly && <NavigateButtonWidget field={children.back} />}
      {result?.file && <ImportProgress file={result.file} />}
      {!responseOnly && (
        <Div className="flex flex-col gap-4">
          {!result?.file && (
            <Span className="text-sm">{t("indexDescription")}</Span>
          )}
          {!form.watch("fileId") && (
            <TextFieldWidget field={children.fileId} fieldName="fileId" />
          )}
          {form.watch("indexed") === undefined && (
            <NumberFieldWidget field={children.indexed} fieldName="indexed" />
          )}
          {(!result?.file || result.file.indexed < result.file.total) && (
            <SubmitButtonWidget<Patch> field={children.submit} />
          )}
        </Div>
      )}
    </WidgetShell>
  );
}
