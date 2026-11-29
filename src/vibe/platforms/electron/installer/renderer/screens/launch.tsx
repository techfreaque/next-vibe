/**
 * Launch: save settings, start the server, connect the unbottled.ai account.
 */

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { RotateCcw } from "next-vibe/ui/components/icons/RotateCcw";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { Span } from "next-vibe/ui/components/span";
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

export function LaunchScreen(): JSX.Element {
  const {
    t,
    go,
    bridge,
    folder,
    config,
    setConfig,
    runSteps,
    installState,
    logs,
  } = useInstaller();
  const [configStatus, setConfigStatus] = useState<StepStatus>(
    config.keep ? "skipped" : "pending",
  );
  const [accountStatus, setAccountStatus] = useState<StepStatus>(
    config.keep || config.aiMode !== "unbottled" ? "skipped" : "pending",
  );
  const [running, setRunning] = useState(false);
  const [failure, setFailure] = useState<{
    error: string;
    hint: string;
  } | null>(null);
  const started = useRef(false);

  const installDir = installState?.installDir || folder?.path || "";
  const serverStatus: StepStatus = installState?.steps.server ?? "pending";
  const wantsAccount = !config.keep && config.aiMode === "unbottled";

  const connect = useCallback(async (): Promise<boolean> => {
    setAccountStatus("in_progress");
    const result = await bridge.connectAccount({
      installDir,
      email: config.unbottledEmail,
      password: config.unbottledPassword,
    });
    setAccountStatus(result.ok ? "done" : "error");
    return result.ok;
  }, [bridge, installDir, config.unbottledEmail, config.unbottledPassword]);

  const run = useCallback(async (): Promise<void> => {
    setRunning(true);
    setFailure(null);
    if (!config.keep && configStatus !== "done") {
      setConfigStatus("in_progress");
      const saved = await bridge.configure({
        installDir,
        adminEmail: config.adminEmail,
        adminPassword: config.adminPassword,
        aiMode: config.aiMode,
        openRouterKey: config.openRouterKey,
      });
      setConfigStatus(saved.ok ? "done" : "error");
      if (!saved.ok) {
        setRunning(false);
        setFailure({ error: saved.error, hint: "" });
        return;
      }
    }
    const server = await runSteps(["server"], installDir);
    if (!server.ok) {
      setRunning(false);
      setFailure({ error: server.error, hint: server.hint });
      return;
    }
    // "Start when I log in" is on by default; the Done screen can turn it off.
    await bridge.setAutostart(true);
    if (wantsAccount && accountStatus !== "done") {
      await connect();
    }
    setRunning(false);
  }, [
    bridge,
    config,
    configStatus,
    installDir,
    runSteps,
    wantsAccount,
    accountStatus,
    connect,
  ]);

  useEffect(() => {
    if (!started.current) {
      started.current = true;
      void run();
    }
  }, [run]);

  // Everything green on the first try: move on by itself.
  const allGreen =
    !running &&
    serverStatus === "done" &&
    (accountStatus === "done" ||
      (accountStatus === "skipped" && !wantsAccount));
  useEffect(() => {
    if (!allGreen) {
      return undefined;
    }
    const timer = setTimeout(() => {
      go("finish");
    }, 900);
    return (): void => {
      clearTimeout(timer);
    };
  }, [allGreen, go]);

  const accountFailed = accountStatus === "error";
  const serverUp = serverStatus === "done";
  const done =
    !running &&
    serverStatus === "done" &&
    (accountStatus === "done" || accountStatus === "skipped");

  return (
    <ScreenShell
      title={t("launch.title")}
      subtitle={t("launch.subtitle")}
      footer={
        <>
          {serverUp ? (
            <Span />
          ) : (
            <Button
              variant="ghost"
              className="gap-1.5"
              disabled={running}
              onClick={() => {
                go("configure");
              }}
            >
              <ChevronLeft className="h-4 w-4" />
              {t("common.back")}
            </Button>
          )}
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
              disabled={!done}
              onClick={() => {
                go("finish");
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
          title={t("launch.tasks.config.title")}
          body={t("launch.tasks.config.body")}
          status={configStatus}
        />
        <TaskRow
          t={t}
          title={t("launch.tasks.server.title")}
          body={
            serverStatus === "done" && installState
              ? `localhost:${installState.port}`
              : t("launch.tasks.server.body")
          }
          status={
            serverStatus === "pending" &&
            running &&
            configStatus !== "in_progress"
              ? "in_progress"
              : serverStatus
          }
        />
        {wantsAccount && (
          <TaskRow
            t={t}
            title={t("launch.tasks.account.title")}
            body={t("launch.tasks.account.body")}
            status={accountStatus}
          />
        )}
      </Div>
      {failure && (
        <ErrorNotice error={failure.error} hint={failure.hint} t={t} />
      )}
      {accountFailed && !running && (
        <Div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4">
          <Notice tone="error">{t("launch.accountFailed")}</Notice>
          <Div className="grid grid-cols-2 gap-4">
            <Div className="flex flex-col gap-1.5">
              <Label htmlFor="retry-email">
                {t("configure.ai.unbottled.email")}
              </Label>
              <Input
                id="retry-email"
                type="email"
                value={config.unbottledEmail}
                onChangeText={(unbottledEmail) => {
                  setConfig({ ...config, unbottledEmail });
                }}
              />
            </Div>
            <Div className="flex flex-col gap-1.5">
              <Label htmlFor="retry-password">
                {t("configure.ai.unbottled.password")}
              </Label>
              <Input
                id="retry-password"
                type="password"
                value={config.unbottledPassword}
                onChangeText={(unbottledPassword) => {
                  setConfig({ ...config, unbottledPassword });
                }}
              />
            </Div>
          </Div>
          <Div className="flex gap-2">
            <Button
              size="sm"
              className="gap-2"
              onClick={async () => {
                setRunning(true);
                await connect();
                setRunning(false);
              }}
            >
              <RotateCcw className="h-4 w-4" />
              {t("common.retry")}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setAccountStatus("skipped");
              }}
            >
              {t("launch.skipAccount")}
            </Button>
          </Div>
        </Div>
      )}
      {done && <Notice tone="success">{t("launch.ready")}</Notice>}
      <LogPanel lines={logs} t={t} />
    </ScreenShell>
  );
}
