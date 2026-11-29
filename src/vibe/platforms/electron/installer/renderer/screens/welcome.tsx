/**
 * Welcome: what the installer does, in three steps.
 */

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { FolderOpen } from "next-vibe/ui/components/icons/FolderOpen";
import { Rocket } from "next-vibe/ui/components/icons/Rocket";
import { Wrench } from "next-vibe/ui/components/icons/Wrench";
import { Span } from "next-vibe/ui/components/span";
import type { IconComponent } from "next-vibe/ui/lib/helper";
import type { JSX } from "react";

import { ScreenShell } from "../components";
import { useInstaller } from "../store";

export function WelcomeScreen(): JSX.Element {
  const { t, go } = useInstaller();

  const points: { icon: IconComponent; title: string; body: string }[] = [
    {
      icon: Wrench,
      title: t("welcome.points.tools.title"),
      body: t("welcome.points.tools.body"),
    },
    {
      icon: FolderOpen,
      title: t("welcome.points.folder.title"),
      body: t("welcome.points.folder.body"),
    },
    {
      icon: Rocket,
      title: t("welcome.points.run.title"),
      body: t("welcome.points.run.body"),
    },
  ];

  return (
    <ScreenShell
      title={t("welcome.title")}
      subtitle={t("welcome.subtitle")}
      footer={
        <>
          <Span className="text-xs text-muted-foreground">
            {t("welcome.duration")}
          </Span>
          <Button
            size="lg"
            className="shrink-0 gap-2"
            onClick={() => {
              go("folder");
            }}
          >
            {t("welcome.start")}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </>
      }
    >
      <Div className="grid gap-3">
        {points.map((point, index) => {
          const Icon = point.icon;
          return (
            <Div
              key={point.title}
              className="flex items-start gap-4 rounded-xl border border-border bg-card p-4"
            >
              <Div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </Div>
              <Div className="flex flex-col gap-0.5">
                <Span className="text-sm font-semibold">
                  {index + 1}. {point.title}
                </Span>
                <Span className="text-sm text-muted-foreground">
                  {point.body}
                </Span>
              </Div>
            </Div>
          );
        })}
      </Div>
    </ScreenShell>
  );
}
