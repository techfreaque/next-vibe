"use client";

import { formatDate } from "next-vibe/core/i18n/core/localization-utils";
import { Button } from "next-vibe/ui/components/button";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { Link } from "next-vibe/ui/components/link";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { JsonFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/json-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useId, useState } from "react";
import { useFieldArray } from "react-hook-form";
import type { z } from "zod";

import type definition from "./definition";
import { CanonKind, CanonKindOptions, StoryDetail } from "./enum";
import type { CanonChange, storySchema } from "./model";

type Get = (typeof definition)["GET"];
type Post = (typeof definition)["POST"];
type Patch = (typeof definition)["PATCH"];
type Story = z.infer<typeof storySchema>;

const panel = "flex flex-col gap-3 rounded-lg border border-border p-4";
const heading = "text-sm font-semibold text-foreground";
const muted = "text-sm text-muted-foreground";

function ChangePreview({ change }: { change: CanonChange }): JSX.Element {
  const t = useWidgetTranslation<Get>();
  return (
    <Div className="flex flex-col gap-1">
      <Span className={heading}>
        {t("ui.labelWithDetail", {
          label: t(change.kind),
          detail: change.key,
        })}
      </Span>
      <Div className="grid gap-2 sm:grid-cols-2">
        <Div className="flex flex-col gap-1 rounded bg-muted/50 p-2">
          <Span className={muted}>{t("ui.before")}</Span>
          <Span className="whitespace-pre-wrap break-words text-sm">
            {change.before ?? t("ui.none")}
          </Span>
        </Div>
        <Div className="flex flex-col gap-1 rounded bg-muted/50 p-2">
          <Span className={muted}>{t("ui.after")}</Span>
          <Span className="whitespace-pre-wrap break-words text-sm">
            {change.after ?? t("ui.none")}
          </Span>
        </Div>
      </Div>
    </Div>
  );
}

function ReviewStory({
  story,
  projectId,
  root,
  canManage,
}: {
  story: Story;
  projectId: string;
  root: string;
  canManage: boolean;
}): JSX.Element {
  const t = useWidgetTranslation<Get>();
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const [selected, setSelected] = useState<number[]>([]);
  const id = useId();
  return (
    <Div className={panel}>
      <Div className="flex flex-wrap items-baseline justify-between gap-2">
        <Span className={heading}>{story.title}</Span>
        <Span className={muted}>
          {story.reviewedAt ? t("ui.reviewed") : t("ui.pending")}
        </Span>
      </Div>
      <Link
        className="text-sm text-primary underline"
        href={`/${locale}/threads/${root}/${projectId}/${story.threadId}?message=${story.messageId}`}
      >
        {t("ui.source")}
      </Link>
      <Span className="whitespace-pre-wrap break-words text-sm">
        {story.summary ?? t("ui.summaryDiscarded")}
      </Span>
      {canManage && !story.reviewedAt && story.proposal.length > 0 && (
        <Span className={muted}>{t("ui.selectChanges")}</Span>
      )}
      {!story.reviewedAt &&
        story.proposal.map((change, index) => (
          <Div
            key={`${change.kind}:${change.key}`}
            className="flex flex-row items-start gap-2"
          >
            {canManage && !story.reviewedAt && (
              <Checkbox
                id={`${id}-${index}`}
                checked={selected.includes(index)}
                onCheckedChange={(checked) =>
                  setSelected((previous) =>
                    checked
                      ? [...previous, index]
                      : previous.filter((item) => item !== index),
                  )
                }
              />
            )}
            <Div className="min-w-0 flex-1">
              {canManage && !story.reviewedAt && (
                <Label htmlFor={`${id}-${index}`}>
                  {t("ui.labelWithDetail", {
                    label: t("ui.apply"),
                    detail: change.key,
                  })}
                </Label>
              )}
              <ChangePreview change={change} />
            </Div>
          </Div>
        ))}
      {canManage && !story.reviewedAt && (
        <Button
          className="self-start"
          onClick={async () => {
            const { default: canon } = await import("./definition");
            navigation.push(canon.PATCH, {
              urlPathParams: { subFolderId: projectId },
              data: {
                decision: {
                  action: "review",
                  storyId: story.id,
                  accepted: selected,
                },
              },
              popNavigationOnSuccess: 1,
            });
          }}
        >
          {selected.length > 0 ? t("ui.apply") : t("ui.finish")}
        </Button>
      )}
    </Div>
  );
}

export function StoryCanonWidget(): JSX.Element {
  const t = useWidgetTranslation<Get>();
  const data = useWidgetValue<Get>();
  const locale = useWidgetLocale();
  const sourceInputId = useId();
  const form = useWidgetForm<Get>();
  const navigation = useWidgetNavigation();
  const [sourceId, setSourceId] = useState("");
  const page = form.watch("page") || 1;
  const projectId = form.watch("subFolderId");
  const source = data?.sources.find((item) => item.id === sourceId);

  if (!data || !projectId) {
    return (
      <Div className="p-4">
        <Span className={muted}>{t("ui.loading")}</Span>
      </Div>
    );
  }
  return (
    <Div className="flex flex-col gap-5 p-4 sm:p-6">
      <Div className="flex flex-row items-center justify-between gap-2">
        <Span className="text-base font-semibold">{t("get.title")}</Span>
        {navigation.canGoBack && (
          <Button variant="ghost" size="sm" onClick={() => navigation.pop()}>
            {t("ui.back")}
          </Button>
        )}
      </Div>
      {data.canManage && data.sources.length > 0 && (
        <Div className="flex flex-wrap items-center gap-2">
          <Label htmlFor={sourceInputId}>{t("fields.thread")}</Label>
          <Select value={source?.id ?? ""} onValueChange={setSourceId}>
            <SelectTrigger id={sourceInputId} className="min-w-48">
              <SelectValue placeholder={t("ui.selectSource")} />
            </SelectTrigger>
            <SelectContent>
              {data.sources.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            disabled={!source}
            onClick={async () => {
              if (!source) {
                return;
              }
              const { default: canon } = await import("./definition");
              navigation.push(canon.POST, {
                urlPathParams: { subFolderId: projectId },
                data: { threadId: source.id },
                popNavigationOnSuccess: 1,
              });
            }}
          >
            {t("ui.close")}
          </Button>
        </Div>
      )}
      <Div className="flex flex-col gap-2">
        <Span className={heading}>{t("ui.stories")}</Span>
        {data.stories.length === 0 && (
          <Span className={muted}>{t("ui.emptyStories")}</Span>
        )}
        {data.stories.map((story) => (
          <ReviewStory
            key={story.id}
            story={story}
            projectId={projectId}
            root={data.rootFolderId}
            canManage={data.canManage}
          />
        ))}
      </Div>
      <Div className="flex flex-col gap-2">
        <Span className={heading}>{t("fields.entries")}</Span>
        {data.entries.length === 0 && (
          <Span className={muted}>{t("ui.emptyEntries")}</Span>
        )}
        {data.entries.map((entry) => (
          <Div key={`${entry.kind}:${entry.key}`} className={panel}>
            <Span className={heading}>
              {t("ui.labelWithDetail", {
                label: t(entry.kind),
                detail: entry.key,
              })}
            </Span>
            <Span className="whitespace-pre-wrap break-words text-sm">
              {entry.after}
            </Span>
          </Div>
        ))}
      </Div>
      <Div className="flex flex-col gap-2">
        <Span className={heading}>{t("fields.events")}</Span>
        {data.events.length === 0 && (
          <Span className={muted}>{t("ui.emptyEvents")}</Span>
        )}
        {data.events.map((event) => (
          <Div className={panel} key={event.sequence}>
            <Div className="flex flex-wrap items-center justify-between gap-2">
              <Span className={muted}>
                {t("ui.labelWithDetail", {
                  label:
                    event.undoOf === null ? t("ui.reviewed") : t("ui.reversal"),
                  detail: formatDate(new Date(event.at), locale, "PPp"),
                })}
              </Span>
              {event.canUndo && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    const { default: canon } = await import("./definition");
                    navigation.push(canon.PATCH, {
                      urlPathParams: { subFolderId: projectId },
                      data: {
                        decision: { action: "undo", sequence: event.sequence },
                      },
                      popNavigationOnSuccess: 1,
                    });
                  }}
                >
                  {t("ui.undo")}
                </Button>
              )}
            </Div>
            {event.changes.map((change) => (
              <ChangePreview
                key={`${change.kind}:${change.key}`}
                change={change}
              />
            ))}
          </Div>
        ))}
      </Div>
      <Div className="flex flex-row gap-2">
        {page > 1 && (
          <Button
            variant="outline"
            onClick={() =>
              form.setValue("page", page - 1, { shouldDirty: true })
            }
          >
            {t("ui.previous")}
          </Button>
        )}
        {data.nextPage !== null && (
          <Button
            variant="outline"
            onClick={() => {
              if (data.nextPage !== null) {
                form.setValue("page", data.nextPage, { shouldDirty: true });
              }
            }}
          >
            {t("ui.next")}
          </Button>
        )}
      </Div>
    </Div>
  );
}

export function StoryProposalWidget({
  field: { children },
}: {
  field: Post["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<Post>();
  const form = useWidgetForm<Post>();
  const navigation = useWidgetNavigation();
  const result = useWidgetValue<Post>();
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "changes",
  });
  const changes = form.watch("changes") ?? [];
  const sourceId = form.watch("threadId");
  const detail = form.watch("detail") ?? StoryDetail.BRIEF;

  return (
    <Div className="flex flex-col gap-4 p-4 sm:p-6">
      <Span className="text-base font-semibold">{t("post.title")}</Span>
      <FormAlertWidget field={{}} />
      {result ? (
        <Span className="text-sm">
          {t("ui.labelWithDetail", {
            label: t("ui.saved"),
            detail: result.story.title,
          })}
        </Span>
      ) : (
        <>
          {!sourceId && (
            <TextFieldWidget fieldName="threadId" field={children.threadId} />
          )}
          <Div className="grid gap-3 sm:grid-cols-2">
            <SelectFieldWidget fieldName="detail" field={children.detail} />
            <SelectFieldWidget
              fieldName="retention"
              field={children.retention}
            />
          </Div>
          <TextareaFieldWidget fieldName="summary" field={children.summary} />
          <Span className={muted}>{t(detail)}</Span>
          <Span className={heading}>{t("fields.changes")}</Span>
          {fields.map((row, index) => {
            const change = changes[index] ?? row;
            return (
              <Div className={panel} key={row.id}>
                <Label htmlFor={`${row.id}-kind`}>{t("fields.changes")}</Label>
                <Select
                  value={change.kind}
                  onValueChange={(kind) =>
                    form.setValue(`changes.${index}.kind`, kind, {
                      shouldDirty: true,
                    })
                  }
                >
                  <SelectTrigger id={`${row.id}-kind`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CanonKindOptions.map(({ value, label }) => (
                      <SelectItem key={value} value={value}>
                        {t(label)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Label htmlFor={`${row.id}-name`}>{t("ui.key")}</Label>
                <Input
                  id={`${row.id}-name`}
                  value={change.key}
                  onChangeText={(key) =>
                    form.setValue(`changes.${index}.key`, key, {
                      shouldDirty: true,
                    })
                  }
                />
                <Div className="flex flex-row items-center gap-2">
                  <Checkbox
                    id={`${row.id}-remove`}
                    checked={change.after === null}
                    onCheckedChange={(checked) =>
                      form.setValue(
                        `changes.${index}.after`,
                        checked ? null : "",
                        {
                          shouldDirty: true,
                        },
                      )
                    }
                  />
                  <Label htmlFor={`${row.id}-remove`}>{t("ui.remove")}</Label>
                </Div>
                {change.after !== null && (
                  <Div className="flex flex-col gap-1">
                    <Label htmlFor={`${row.id}-text`}>
                      {t("ui.afterInput")}
                    </Label>
                    <Input
                      id={`${row.id}-text`}
                      value={change.after}
                      onChangeText={(after) =>
                        form.setValue(`changes.${index}.after`, after, {
                          shouldDirty: true,
                        })
                      }
                    />
                  </Div>
                )}
                <Button
                  variant="ghost"
                  className="self-start"
                  onClick={() => remove(index)}
                >
                  {t("ui.discard")}
                </Button>
              </Div>
            );
          })}
          <Button
            variant="outline"
            className="self-start"
            disabled={fields.length >= 32}
            onClick={() =>
              append(
                { kind: CanonKind.CHARACTER, key: "", after: "" },
                { shouldFocus: false },
              )
            }
          >
            {t("ui.add")}
          </Button>
          <SubmitButtonWidget<Post> field={{ text: "ui.save" }} />
        </>
      )}
      {navigation.canGoBack && (
        <Button variant="ghost" onClick={() => navigation.pop()}>
          {t("ui.back")}
        </Button>
      )}
    </Div>
  );
}

export function StoryReviewWidget({
  field: { children },
}: {
  field: Patch["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<Patch>();
  const form = useWidgetForm<Patch>();
  const result = useWidgetValue<Patch>();
  const navigation = useWidgetNavigation();
  const decision = form.watch("decision");
  return (
    <Div className="flex flex-col gap-4 p-4 sm:p-6">
      <Span className="text-base font-semibold">{t("patch.title")}</Span>
      <FormAlertWidget field={{}} />
      {result ? (
        <Span className="text-sm">{t("ui.saved")}</Span>
      ) : (
        <>
          {!decision && (
            <JsonFieldWidget fieldName="decision" field={children.decision} />
          )}
          {decision?.action === "review" &&
            (decision.accepted?.length ?? 0) > 0 && (
              <Span className={muted}>{t("ui.publish")}</Span>
            )}
          <SubmitButtonWidget<Patch>
            field={{
              text:
                decision?.action === "undo" ? "ui.confirmUndo" : "ui.finish",
            }}
          />
        </>
      )}
      {navigation.canGoBack && (
        <Button variant="ghost" onClick={() => navigation.pop()}>
          {t("ui.back")}
        </Button>
      )}
    </Div>
  );
}
