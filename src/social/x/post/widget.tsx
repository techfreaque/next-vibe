"use client";

import { isCliPlatform } from "next-vibe/platforms/platforms";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "next-vibe/ui/components/alert-dialog";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetPlatform,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { type JSX, useState } from "react";

import { XPostState } from "../enum";
import { PostPicture } from "../post-picture";
import {
  composePost,
  countCharacters,
  formatUsd,
  postPrice,
  X_MAX_LENGTH,
  X_PRICE,
} from "../text";
import type definition from "./definition";
import { PictureField } from "./picture-field";

function PostResult({
  data,
}: {
  data: typeof definition.POST.types.ResponseOutput;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const cli = isCliPlatform(useWidgetPlatform());
  const { push } = useWidgetNavigation();
  const { post } = data;
  const sent = post.state === XPostState.SENT;
  const openList = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../posts/definition");
      push(def.default.GET, {});
    })();
  };
  return (
    <Div className="flex flex-col gap-4">
      <ResultBanner
        variant={sent ? "success" : "info"}
        title={t(
          data.alreadySent
            ? "post.alreadySent"
            : sent
              ? "post.sentNow"
              : "post.savedDraft",
        )}
        message={[
          t("post.counter", {
            characters: String(data.characters),
            limit: String(X_MAX_LENGTH),
          }),
          t("post.cost", { price: formatUsd(data.priceUsd, locale) }),
        ].join(" · ")}
      />
      <P className="whitespace-pre-line wrap-anywhere">
        {composePost(post.text, post.link)}
      </P>
      {post.image && interactive && <PostPicture image={post.image} />}
      {post.url && cli && <Span>{post.url}</Span>}
      {cli && !sent && (
        <Span className="text-sm text-muted-foreground">
          {t("fields.draftId")}: {post.id}
        </Span>
      )}
      {interactive && (
        <Div className="flex flex-wrap gap-2">
          {post.url && (
            <Button asChild size="sm">
              <Link href={post.url} target="_blank" rel="noreferrer">
                {t("post.open")}
              </Link>
            </Button>
          )}
          <Button type="button" size="sm" variant="outline" onClick={openList}>
            {t("post.toList")}
          </Button>
        </Div>
      )}
    </Div>
  );
}

export function XPostWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const form = useWidgetForm<typeof definition.POST>();
  const interactive = useWidgetIsInteractive();
  const submitting = useWidgetIsSubmitting();
  const onSubmit = useWidgetOnSubmit();
  const [confirming, setConfirming] = useState(false);
  const c = field.children;

  const composed = composePost(form.watch("text") ?? "", form.watch("link"));
  const answering = form.watch("replyToText");
  const image = form.watch("image");
  const isReply = Boolean(form.watch("replyToId"));
  const characters = countCharacters(composed);
  const tooLong = characters > X_MAX_LENGTH;
  const blocked = submitting || tooLong || !form.watch("text")?.trim();
  const price = formatUsd(postPrice(composed, isReply) / 1_000_000, locale);

  const submit = (send: boolean): void => {
    form.setValue("send", send, { shouldDirty: true });
    onSubmit?.();
  };

  return (
    <AdminForm
      width="wide"
      title={t(isReply ? "post.replyTitle" : "post.title")}
      overrideTitle={isReply}
      description={t("post.description")}
      saved={data !== undefined && data !== null}
      primaryAction={
        interactive ? (
          <Button
            type="button"
            disabled={blocked}
            onClick={() => setConfirming(true)}
          >
            {t("post.sendNow")}
          </Button>
        ) : undefined
      }
      secondaryActions={
        interactive ? (
          <Button
            type="button"
            variant="outline"
            disabled={blocked}
            onClick={() => submit(false)}
          >
            {t("post.saveDraft")}
          </Button>
        ) : undefined
      }
      result={data ? <PostResult data={data} /> : undefined}
    >
      {answering && (
        <Div className="flex flex-col gap-0.5 rounded-md bg-muted px-3 py-2">
          <Span className="text-xs text-muted-foreground">
            {t("fields.replyToId")}
          </Span>
          <P className="whitespace-pre-line text-sm wrap-anywhere">
            {answering}
          </P>
        </Div>
      )}
      <AdminFormSection title={t("post.writeSection")} columns={1}>
        <TextareaFieldWidget fieldName="text" field={c.text} />
        <TextFieldWidget fieldName="link" field={c.link} />
        {interactive ? (
          <PictureField />
        ) : (
          <>
            <TextFieldWidget fieldName="image" field={c.image} />
            <TextFieldWidget fieldName="replyToId" field={c.replyToId} />
            <TextFieldWidget fieldName="draftId" field={c.draftId} />
            <BooleanFieldWidget fieldName="send" field={c.send} />
          </>
        )}
      </AdminFormSection>
      {interactive && (
        <AdminFormSection title={t("post.preview")} columns={1}>
          <Div className="flex flex-col gap-3 rounded-lg border p-4">
            <P
              className={
                composed
                  ? "whitespace-pre-line text-base wrap-anywhere"
                  : "text-base text-muted-foreground"
              }
            >
              {composed || t("post.previewEmpty")}
            </P>
            {image && <PostPicture image={image} />}
          </Div>
          <Div
            aria-live="polite"
            className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground"
          >
            <Span
              className={
                tooLong
                  ? "font-medium tabular-nums text-destructive"
                  : "tabular-nums"
              }
            >
              {t("post.counter", {
                characters: String(characters),
                limit: String(X_MAX_LENGTH),
              })}
            </Span>
            {composed && <Span>{t("post.cost", { price })}</Span>}
            {!isReply && (
              <Span>
                {t("post.costNote", {
                  withLink: formatUsd(X_PRICE.postWithLink / 1_000_000, locale),
                  without: formatUsd(X_PRICE.post / 1_000_000, locale),
                })}
              </Span>
            )}
          </Div>
        </AdminFormSection>
      )}
      {interactive && (
        <AlertDialog open={confirming} onOpenChange={setConfirming}>
          <AlertDialogContent className="w-[calc(100%-2rem)] rounded-lg">
            <AlertDialogHeader>
              <AlertDialogTitle>{t("post.confirmTitle")}</AlertDialogTitle>
              <AlertDialogDescription>
                {t("post.confirmText")} {t("post.cost", { price })}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <P className="whitespace-pre-line rounded-md bg-muted px-3 py-2 text-sm wrap-anywhere">
              {composed}
            </P>
            {image && <PostPicture image={image} />}
            <AlertDialogFooter className="gap-2 sm:space-x-0">
              <AlertDialogCancel className="mt-0 min-h-11">
                {t("post.confirmNo")}
              </AlertDialogCancel>
              <AlertDialogAction
                className="min-h-11"
                onClick={() => submit(true)}
              >
                {t("post.confirmYes")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </AdminForm>
  );
}
