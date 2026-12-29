"use client";

/**
 * Saved Studio defaults (GET view, POST save).
 * Web: one card per tool with what the Studio starts with.
 * CLI / MCP / AI: plain lines, one per tool.
 */

import { createHref } from "next-vibe/agent/media/media-studio/create-kinds";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { isAgentPlatform, isCliPlatform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetLocale,
  useWidgetPlatform,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { IntFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/int-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { ImageQuality, ImageSize } from "../../image-generation/enum";
import { getImageGenModelById } from "../../image-generation/models";
import { getVideoGenModelById } from "../../video-generation/models";
import type { StudioDefaultKind } from "./apply";
import type definitions from "./definition";
import type { StudioDefaultsResponseOutput } from "./definition";
import { scopedTranslation } from "./i18n";

const SIZE_KEYS = {
  [ImageSize.SQUARE_1024]: "post.fields.size.square",
  [ImageSize.LANDSCAPE_1792]: "post.fields.size.landscape",
  [ImageSize.PORTRAIT_1792]: "post.fields.size.portrait",
} as const;

const QUALITY_KEYS = {
  [ImageQuality.STANDARD]: "post.fields.quality.standard",
  [ImageQuality.HD]: "post.fields.quality.hd",
} as const;

interface Row {
  label: string;
  value: string;
}

/** Label/value lines of one tool's saved set, unset fields included. */
function toolRows(
  kind: StudioDefaultKind,
  defaults: StudioDefaultsResponseOutput,
  locale: CountryLanguage,
): Row[] {
  const { t } = scopedTranslation.scopedT(locale);
  const notSet = t("widget.notSet");
  const ratio = (value: string | undefined): string =>
    !value || value === "auto" ? notSet : value;
  if (kind === "image") {
    const image = defaults.image;
    return [
      {
        label: t("get.response.model"),
        value: image.model
          ? (getImageGenModelById(image.model)?.name ?? image.model)
          : t("widget.usual"),
      },
      { label: t("get.response.aspectRatio"), value: ratio(image.aspectRatio) },
      {
        label: t("get.response.size"),
        value: image.size ? t(SIZE_KEYS[image.size]) : notSet,
      },
      {
        label: t("get.response.quality"),
        value: image.quality ? t(QUALITY_KEYS[image.quality]) : notSet,
      },
    ];
  }
  const video = defaults.video;
  return [
    {
      label: t("get.response.model"),
      value: video.model
        ? (getVideoGenModelById(video.model)?.name ?? video.model)
        : t("widget.usual"),
    },
    { label: t("get.response.aspectRatio"), value: ratio(video.aspectRatio) },
    {
      label: t("get.response.duration"),
      value:
        video.duration !== undefined
          ? t("widget.secondsValue", { seconds: video.duration })
          : notSet,
    },
    {
      label: t("get.response.resolution"),
      value: video.resolution ?? notSet,
    },
  ];
}

const KINDS: readonly StudioDefaultKind[] = ["image", "video"];

function DefaultsView({
  defaults,
}: {
  defaults: StudioDefaultsResponseOutput | undefined;
}): JSX.Element {
  const locale = useWidgetLocale();
  const platform = useWidgetPlatform();
  const { t } = scopedTranslation.scopedT(locale);

  if (isCliPlatform(platform) || isAgentPlatform(platform)) {
    if (!defaults) {
      return <Span>{t("widget.loading")}</Span>;
    }
    return (
      <Div className="flex flex-col gap-1">
        {KINDS.map((kind) => (
          <Span key={kind}>
            {`${t(`get.response.${kind}`)}: ${toolRows(kind, defaults, locale)
              .map((row) => `${row.label} ${row.value}`)
              .join(" · ")}`}
          </Span>
        ))}
      </Div>
    );
  }

  if (!defaults) {
    return (
      <P className="text-sm text-muted-foreground">{t("widget.loading")}</P>
    );
  }
  const empty = KINDS.every((kind) =>
    Object.values(defaults[kind]).every((value) => value === undefined),
  );
  return (
    <Div className="flex flex-col gap-3">
      {empty ? (
        <P className="m-0 text-sm text-muted-foreground">{t("widget.empty")}</P>
      ) : null}
      <Div className="grid gap-3 sm:grid-cols-2">
        {KINDS.map((kind) => (
          <Div
            key={kind}
            data-testid={`studio-defaults-${kind}`}
            className="flex flex-col gap-3 rounded-xl border bg-card p-4"
          >
            <Span className="text-sm font-semibold">
              {t(`get.response.${kind}`)}
            </Span>
            <Div className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
              {toolRows(kind, defaults, locale).map((row) => (
                <Div key={row.label} className="contents">
                  <Span className="text-muted-foreground">{row.label}</Span>
                  <Span className="font-medium">{row.value}</Span>
                </Div>
              ))}
            </Div>
            <Link
              href={createHref(locale, kind)}
              className="w-fit text-xs font-medium text-primary underline-offset-4 hover:underline"
            >
              {t("widget.openStudio", { kind: t(`get.response.${kind}`) })}
            </Link>
          </Div>
        ))}
      </Div>
    </Div>
  );
}

export function StudioDefaultsViewWidget(): JSX.Element {
  const defaults = useWidgetValue<typeof definitions.GET>();
  return (
    <WidgetShell className="gap-4">
      <DefaultsView defaults={defaults} />
    </WidgetShell>
  );
}

export function StudioDefaultsSaveWidget({
  field,
}: {
  field: (typeof definitions.POST)["fields"];
}): JSX.Element {
  const saved = useWidgetValue<typeof definitions.POST>();
  const platform = useWidgetPlatform();
  const c = field.children;
  if (isCliPlatform(platform) || isAgentPlatform(platform)) {
    return <DefaultsView defaults={saved} />;
  }
  return (
    <WidgetShell className="gap-4">
      <Div className="grid gap-4 sm:grid-cols-2">
        <SelectFieldWidget fieldName="kind" field={c.kind} />
        <TextFieldWidget fieldName="model" field={c.model} />
        <SelectFieldWidget fieldName="aspectRatio" field={c.aspectRatio} />
        <SelectFieldWidget fieldName="size" field={c.size} />
        <SelectFieldWidget fieldName="quality" field={c.quality} />
        <IntFieldWidget fieldName="duration" field={c.duration} />
        <TextFieldWidget fieldName="resolution" field={c.resolution} />
      </Div>
      <SubmitButtonWidget<typeof definitions.POST>
        field={{ text: "post.submit" }}
      />
      {saved ? <DefaultsView defaults={saved} /> : null}
    </WidgetShell>
  );
}
