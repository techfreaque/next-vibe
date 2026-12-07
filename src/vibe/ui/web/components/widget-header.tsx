import * as React from "react";

import { cn } from "../../../unified-ui/_shared/cn";
import {
  type ToolPageFrame,
  useToolPageFrame,
  useToolPageNested,
} from "../../../unified-ui/templates/control-panel/context";
import type { StyleType } from "../utils/style-type";
import { SlotPortal } from "./slot-portal";

export type WidgetHeaderProps = {
  title: string;
  titleAccessory?: React.ReactNode;
  size?: "section" | "page";
  subtitle?: string;
  breadcrumb?: React.ReactNode;
  backButton?: React.ReactNode;
  actions?: React.ReactNode;
  border?: boolean;
} & StyleType;

export function WidgetHeader({
  title,
  titleAccessory,
  size = "section",
  subtitle,
  breadcrumb,
  backButton,
  actions,
  border = true,
  className,
  style,
}: WidgetHeaderProps): React.JSX.Element {
  const frame = useToolPageFrame();
  const nested = useToolPageNested();
  if (size === "page" && frame) {
    return (
      <FramedPageHeader
        frame={frame}
        title={title}
        titleAccessory={titleAccessory}
        subtitle={subtitle}
        actions={actions}
      />
    );
  }
  if (size === "page" && nested) {
    // An embedded endpoint page: the outer frame has the page title, so this
    // one is a section heading.
    return (
      <header
        className={cn(
          "flex min-w-0 flex-wrap items-center gap-2",
          border && "border-b pb-3",
          className,
        )}
        style={style}
      >
        <h2 className="mr-auto min-w-0 break-words text-base font-semibold leading-6">
          {title}
        </h2>
        {titleAccessory}
        {actions && (
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {actions}
          </div>
        )}
        {subtitle && (
          <p className="basis-full text-sm text-muted-foreground">{subtitle}</p>
        )}
      </header>
    );
  }
  if (size === "page") {
    return (
      <header
        className={cn(
          "flex min-w-0 flex-col gap-2",
          border && "border-b pb-4",
          className,
        )}
        style={style}
      >
        {breadcrumb}
        {backButton && <div className="flex min-w-0">{backButton}</div>}
        <div className="flex flex-wrap items-start gap-3 @lg:items-center">
          <div className="mr-auto min-w-0 basis-full @lg:min-w-48 @lg:flex-1">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <h1 className="min-w-0 break-words text-2xl font-semibold leading-tight tracking-tight">
                {title}
              </h1>
              {titleAccessory}
            </div>
            {subtitle && (
              <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
            )}
          </div>
          {actions && (
            <div className="flex w-full min-w-0 max-w-full flex-wrap items-center gap-2 @lg:w-auto">
              {actions}
            </div>
          )}
        </div>
      </header>
    );
  }
  return (
    <div
      className={cn(
        "flex items-center gap-2 pb-3",
        border && "border-b",
        className,
      )}
      style={style}
    >
      {backButton}
      <span className="font-semibold text-base mr-auto truncate">{title}</span>
      {titleAccessory}
      {actions ? (
        <div className="flex items-center gap-2 flex-shrink-0">{actions}</div>
      ) : null}
    </div>
  );
}
WidgetHeader.displayName = "WidgetHeader";

/**
 * A page header inside a /tools page: no second title row. Actions join the
 * control panel next to the breadcrumbs, the subtitle and accessory become
 * its caption, and a record page names the record in the breadcrumb.
 * Back buttons and breadcrumbs are dropped: the panel's trail goes back.
 */
function FramedPageHeader({
  frame,
  title,
  titleAccessory,
  subtitle,
  actions,
}: {
  frame: ToolPageFrame;
  title: string;
  titleAccessory?: React.ReactNode;
  subtitle?: string;
  actions?: React.ReactNode;
}): React.JSX.Element {
  const { record, setTitle, slots } = frame;
  React.useEffect(() => {
    if (!record) {
      return undefined;
    }
    setTitle(title);
    return (): void => setTitle(undefined);
  }, [record, setTitle, title]);
  return (
    <>
      {actions && <SlotPortal target={slots.actions}>{actions}</SlotPortal>}
      {(titleAccessory || subtitle) && (
        <SlotPortal target={slots.caption}>
          {titleAccessory}
          {subtitle && <span className="min-w-0">{subtitle}</span>}
        </SlotPortal>
      )}
    </>
  );
}
