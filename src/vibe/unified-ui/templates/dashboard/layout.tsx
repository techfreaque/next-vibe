"use client";

import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import type { JSX, ReactNode } from "react";

import { ToolReadCaption } from "../states/read-caption";
import { useDashboardTemplate } from "./context";

export interface DashboardLayoutProps {
  title: string;
  answer?: string;
  scope?: string;
  scopeDetail?: string;
  pace?: ReactNode;
  lead?: ReactNode;
  backButton?: ReactNode;
  actions?: ReactNode;
  controls?: ReactNode;
  measures?: ReactNode;
  why?: ReactNode;
  attention?: ReactNode;
  children?: ReactNode;
}

/** Present the current answer and its scope before the underlying evidence. */
export function DashboardLayout({
  title,
  answer,
  scope,
  scopeDetail,
  pace,
  lead,
  backButton,
  actions,
  controls,
  measures,
  why,
  attention,
  children,
}: DashboardLayoutProps): JSX.Element {
  const dashboard = useDashboardTemplate();
  if (dashboard) {
    const caption = (
      <ToolReadCaption
        scopeText={scopeDetail === undefined ? scope : undefined}
      >
        {scopeDetail}
      </ToolReadCaption>
    );
    return (
      <WidgetShell layout="page">
        <WidgetHeader
          title={title}
          size="page"
          border={false}
          backButton={backButton}
          actions={actions}
        />
        {answer || pace || lead || measures ? (
          <Div className="flex min-w-0 flex-col gap-3 rounded-xl border border-primary/20 bg-card p-3 sm:gap-4 sm:p-5">
            <Div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
              <Div className="min-w-0 flex-1 space-y-2">
                {answer && (
                  <P className="max-w-3xl text-lg font-semibold leading-snug sm:text-2xl">
                    {answer}
                  </P>
                )}
                {caption}
              </Div>
              {pace && (
                <Div className="min-w-0 shrink-0 lg:max-w-sm">{pace}</Div>
              )}
            </Div>
            {measures}
            {lead}
          </Div>
        ) : (
          caption
        )}
        {controls}
        {why}
        {attention}
        {children}
      </WidgetShell>
    );
  }
  return (
    <WidgetShell className="min-w-0">
      <WidgetHeader
        title={title}
        size="page"
        border={false}
        subtitle={answer}
        backButton={backButton}
        actions={actions}
      />
      {scope && <P className="text-sm text-muted-foreground">{scope}</P>}
      {pace}
      {controls}
      {measures}
      {lead}
      {why}
      {attention}
      {children}
    </WidgetShell>
  );
}
