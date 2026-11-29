/**
 * Tools: git + Bun, checked and installed by the script (user space).
 */

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { RotateCcw } from "next-vibe/ui/components/icons/RotateCcw";
import type { JSX } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

import type { StepStatus } from "../../protocol";
import {
  ErrorNotice,
  LogPanel,
  Notice,
  ScreenShell,
  TaskRow,
} from "../components";
import { useInstaller } from "../store";

export function ToolsScreen(): JSX.Element {
  const { t, go, runSteps, installState, logs } = useInstaller();
  const [running, setRunning] = useState(false);
  const [failure, setFailure] = useState<{
    error: string;
    hint: string;
  } | null>(null);
  const started = useRef(false);

  const steps = installState?.steps;
  const gitStatus: StepStatus = steps?.git ?? "pending";
  const bunStatus: StepStatus = steps?.bun ?? "pending";
  const ready = gitStatus === "done" && bunStatus === "done" && !running;

  const run = useCallback(async (): Promise<void> => {
    setRunning(true);
    setFailure(null);
    const result = await runSteps(["git", "bun"]);
    setRunning(false);
    if (!result.ok) {
      setFailure({ error: result.error, hint: result.hint });
    }
  }, [runSteps]);

  useEffect(() => {
    if (!started.current) {
      started.current = true;
      void run();
    }
  }, [run]);

  return (
    <ScreenShell
      title={t("tools.title")}
      subtitle={t("tools.subtitle")}
      footer={
        <>
          <Button
            variant="ghost"
            className="gap-1.5"
            disabled={running}
            onClick={() => {
              go("folder");
            }}
          >
            <ChevronLeft className="h-4 w-4" />
            {t("common.back")}
          </Button>
          {failure ? (
            <Button
              size="lg"
              className="gap-2"
              onClick={() => {
                void run();
              }}
            >
              <RotateCcw className="h-4 w-4" />
              {t("common.retry")}
            </Button>
          ) : (
            <Button
              size="lg"
              className="gap-2"
              disabled={!ready}
              onClick={() => {
                go("source");
              }}
            >
              {t("common.continue")}
              <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </>
      }
    >
      <Div className="flex flex-col gap-3">
        <TaskRow
          t={t}
          title={t("tools.git.title")}
          body={t("tools.git.body")}
          status={
            gitStatus === "pending" && running ? "in_progress" : gitStatus
          }
          detail={installState?.versions.git.replace(/^git version\s*/, "")}
        />
        <TaskRow
          t={t}
          title={t("tools.bun.title")}
          body={t("tools.bun.body")}
          status={bunStatus}
          detail={installState?.versions.bun}
        />
      </Div>
      {failure && (
        <ErrorNotice error={failure.error} hint={failure.hint} t={t} />
      )}
      {ready && <Notice tone="success">{t("tools.ready")}</Notice>}
      <LogPanel lines={logs} t={t} />
    </ScreenShell>
  );
}
