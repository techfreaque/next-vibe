/**
 * Launcher: shown when the installer opens on a finished install. Start,
 * open or stop that copy; setting up another copy is a secondary link.
 */

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ExternalLink } from "next-vibe/ui/components/icons/ExternalLink";
import { FolderOpen } from "next-vibe/ui/components/icons/FolderOpen";
import { Key } from "next-vibe/ui/components/icons/Key";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Play } from "next-vibe/ui/components/icons/Play";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { RefreshCw } from "next-vibe/ui/components/icons/RefreshCw";
import { StopCircle } from "next-vibe/ui/components/icons/StopCircle";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";
import { useCallback, useEffect, useState } from "react";

import { AutostartToggle } from "../autostart-toggle";
import {
  CopyField,
  ErrorNotice,
  LogPanel,
  Notice,
  ScreenShell,
} from "../components";
import { appAddress, DEFAULT_PORT, useInstaller } from "../store";

/**
 * Canonical version shown in the launcher: prefers the installed copy's
 * package.json version, falling back to the packaged installer's runtime
 * `app.getVersion()`.
 */
export function resolveLauncherVersion(
  existingVersion?: string,
  appVersion?: string,
): string {
  return existingVersion?.trim() || appVersion?.trim() || "";
}

export function LauncherScreen(): JSX.Element {
  const {
    t,
    locale,
    info,
    bridge,
    runSteps,
    installState,
    logs,
    leaveLauncher,
  } = useInstaller();
  const existing = info.existing;
  const installDir = existing?.installDir ?? "";
  const port = installState?.port ?? existing?.port ?? DEFAULT_PORT;
  const [installedVersion, setInstalledVersion] = useState(
    () => existing?.version?.trim() || "",
  );
  const displayVersion = resolveLauncherVersion(
    installedVersion,
    info.appVersion,
  );
  const [running, setRunning] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [resetOpen, setResetOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [failure, setFailure] = useState<{
    error: string;
    hint: string;
  } | null>(null);

  const refresh = useCallback(async (): Promise<void> => {
    setRunning(await bridge.serverRunning(installDir));
  }, [bridge, installDir]);

  useEffect(() => {
    const timer = setInterval(() => {
      void refresh();
    }, 3000);
    const first = setTimeout(() => {
      void refresh();
    }, 0);
    return (): void => {
      clearInterval(timer);
      clearTimeout(first);
    };
  }, [refresh]);

  const openApp = (nextPort: number): Promise<void> =>
    bridge.openApp({
      installDir,
      port: nextPort,
      locale,
      email: existing?.adminEmail,
    });

  const start = async (): Promise<void> => {
    setBusy(true);
    setFailure(null);
    const result = await runSteps(["server"], installDir);
    setBusy(false);
    if (result.ok) {
      setRunning(true);
      const nextPort = result.state?.port ?? port;
      await openApp(nextPort);
      return;
    }
    setFailure({
      error: result.error || t("launcher.failed"),
      hint: result.hint,
    });
  };

  const stop = async (): Promise<void> => {
    setBusy(true);
    await bridge.stopServer(installDir);
    setBusy(false);
    setRunning(false);
  };

  /** Stops the server if needed, waits for it to go away. */
  const stopAndWait = async (): Promise<void> => {
    if (!(await bridge.serverRunning(installDir))) {
      return;
    }
    await bridge.stopServer(installDir);
    for (let i = 0; i < 30; i++) {
      if (!(await bridge.serverRunning(installDir))) {
        return;
      }
      await new Promise((resolve) => {
        setTimeout(resolve, 500);
      });
    }
  };

  const update = async (): Promise<void> => {
    setBusy(true);
    setFailure(null);
    setNotice("");
    await stopAndWait();
    const pulled = await bridge.pullUpdates(installDir);
    if (!pulled.ok) {
      setBusy(false);
      setRunning(false);
      setFailure({ error: t("launcher.updateFailed"), hint: "" });
      return;
    }
    const result = await runSteps(["dependencies", "server"], installDir);
    setBusy(false);
    setRunning(result.ok);
    if (result.ok) {
      const refreshed = await bridge.info();
      setInstalledVersion(refreshed.existing?.version?.trim() || "");
      setNotice(t("launcher.updated"));
    } else {
      setFailure({
        error: result.error || t("launcher.failed"),
        hint: result.hint,
      });
    }
  };

  const savePassword = async (): Promise<void> => {
    setBusy(true);
    setFailure(null);
    const saved = await bridge.resetPassword({ installDir, password });
    if (!saved.ok) {
      setBusy(false);
      setFailure({ error: saved.error, hint: "" });
      return;
    }
    // The new password is applied when the server starts.
    await stopAndWait();
    const result = await runSteps(["server"], installDir);
    setBusy(false);
    setRunning(result.ok);
    setPassword("");
    setResetOpen(false);
    setNotice(t("launcher.resetDone"));
  };

  return (
    <ScreenShell
      title={t("launcher.title")}
      subtitle={t("launcher.subtitle")}
      footer={
        <>
          <Button
            variant="ghost"
            className="gap-1.5 text-muted-foreground"
            disabled={busy}
            onClick={leaveLauncher}
          >
            <Plus className="h-4 w-4" />
            {t("launcher.another")}
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="gap-2"
            onClick={() => {
              void bridge.openFolder(installDir);
            }}
          >
            <FolderOpen className="h-4 w-4" />
            {t("finish.openFolder")}
          </Button>
        </>
      }
    >
      <Div className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 shadow-xs">
        <Div className="flex items-center justify-between gap-4">
          <Div className="flex flex-wrap items-center gap-2.5">
            <Span
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium",
                busy
                  ? "bg-primary/10 text-primary"
                  : running
                    ? "bg-success/10 text-success"
                    : "bg-muted text-muted-foreground",
              )}
            >
              <Span
                className={cn(
                  "h-2 w-2 rounded-full",
                  busy
                    ? "animate-pulse bg-primary"
                    : running
                      ? "bg-success"
                      : "bg-muted-foreground/50",
                )}
              />
              {busy
                ? running
                  ? t("launcher.stop")
                  : t("launcher.starting")
                : running
                  ? t("launcher.running")
                  : t("launcher.stopped")}
            </Span>
            {displayVersion ? (
              <Span
                data-testid="launcher-version"
                className="inline-flex items-center rounded-full border border-border bg-muted/50 px-2.5 py-1 font-mono text-xs font-medium text-muted-foreground"
              >
                {t("rail.version", { version: displayVersion })}
              </Span>
            ) : null}
          </Div>
          <Div className="flex gap-2">
            {running && !busy ? (
              <>
                <Button
                  variant="outline"
                  className="gap-2"
                  disabled={busy}
                  onClick={() => {
                    void stop();
                  }}
                >
                  <StopCircle className="h-4 w-4" />
                  {t("launcher.stop")}
                </Button>
                <Button
                  className="gap-2"
                  onClick={() => {
                    void openApp(port);
                  }}
                >
                  <ExternalLink className="h-4 w-4" />
                  {t("launcher.open")}
                </Button>
              </>
            ) : (
              <Button
                size="lg"
                className="gap-2"
                disabled={busy}
                onClick={() => {
                  void start();
                }}
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
                {busy ? t("launcher.starting") : t("launcher.start")}
              </Button>
            )}
          </Div>
        </Div>
        <Div className="grid gap-3">
          <Div className="flex flex-col gap-1.5">
            <Span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {t("launcher.address")}
            </Span>
            <CopyField value={appAddress(port)} t={t} />
          </Div>
          {existing?.adminEmail ? (
            <Div className="flex flex-col gap-1.5">
              <Span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {t("finish.adminLogin")}
              </Span>
              <CopyField value={existing.adminEmail} t={t} />
            </Div>
          ) : null}
          <Div className="flex flex-col gap-1.5">
            <Span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {t("launcher.folder")}
            </Span>
            <CopyField value={installDir} t={t} />
          </Div>
        </Div>
      </Div>
      <AutostartToggle />
      <Div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          size="sm"
          className="gap-2"
          disabled={busy}
          onClick={() => {
            void update();
          }}
        >
          <RefreshCw className={cn("h-4 w-4", busy && "animate-spin")} />
          {t("launcher.update")}
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="gap-2"
          disabled={busy}
          onClick={() => {
            setResetOpen(!resetOpen);
          }}
        >
          <Key className="h-4 w-4" />
          {t("launcher.resetPassword")}
        </Button>
      </Div>
      {resetOpen && (
        <Div className="flex items-end gap-2 rounded-xl border border-border bg-card p-4">
          <Div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <Label htmlFor="new-password">{t("launcher.newPassword")}</Label>
            <Input
              id="new-password"
              type="password"
              value={password}
              autoComplete="new-password"
              placeholder={t("configure.admin.passwordPlaceholder")}
              onChangeText={setPassword}
            />
          </Div>
          <Button
            disabled={busy || password.length < 8}
            onClick={() => {
              void savePassword();
            }}
          >
            {t("launcher.resetSave")}
          </Button>
        </Div>
      )}
      {notice && <Notice tone="success">{notice}</Notice>}
      {failure && (
        <ErrorNotice error={failure.error} hint={failure.hint} t={t} />
      )}
      {(busy || failure) && <LogPanel lines={logs} t={t} />}
    </ScreenShell>
  );
}
