/**
 * Download: public clone or private GitHub copy, then packages.
 */

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Download } from "next-vibe/ui/components/icons/Download";
import { ExternalLink } from "next-vibe/ui/components/icons/ExternalLink";
import { Github } from "next-vibe/ui/components/icons/Github";
import { Globe } from "next-vibe/ui/components/icons/Globe";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Lock } from "next-vibe/ui/components/icons/Lock";
import { RotateCcw } from "next-vibe/ui/components/icons/RotateCcw";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";
import { useCallback, useEffect, useState } from "react";

import type { GhCode, StepStatus } from "../../protocol";
import {
  ChoiceCard,
  copyText,
  ErrorNotice,
  latestTransfer,
  LogPanel,
  Notice,
  ScreenShell,
  TaskRow,
} from "../components";
import { useInstaller } from "../store";

const REPO_NAME_PATTERN = /^[a-zA-Z0-9._-]{1,100}$/;

type GhPhase =
  | "checking"
  | "missing"
  | "installing"
  | "signedOut"
  | "waiting"
  | "signedIn";

function GithubPanel({
  phase,
  user,
  code,
  error,
  repoName,
  onRepoName,
  onInstall,
  onSignIn,
}: {
  phase: GhPhase;
  user: string;
  code: GhCode | null;
  error: string;
  repoName: string;
  onRepoName: (name: string) => void;
  onInstall: () => void;
  onSignIn: () => void;
}): JSX.Element {
  const { t, bridge } = useInstaller();
  const repoValid = REPO_NAME_PATTERN.test(repoName);
  return (
    <Div className="flex flex-col gap-3 border-t border-border pt-3">
      {phase === "checking" && (
        <Div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          {t("source.github.checking")}
        </Div>
      )}
      {(phase === "missing" || phase === "installing") && (
        <Div className="flex items-center justify-between gap-4">
          <Span className="text-sm text-muted-foreground">
            {t("source.github.missing")}
          </Span>
          <Button
            variant="outline"
            size="sm"
            className="shrink-0 gap-2"
            disabled={phase === "installing"}
            onClick={onInstall}
          >
            {phase === "installing" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            {phase === "installing"
              ? t("source.github.installing")
              : t("source.github.install")}
          </Button>
        </Div>
      )}
      {phase === "signedOut" && (
        <Div className="flex items-center justify-between gap-4">
          <Div className="flex flex-col">
            <Span className="text-sm font-semibold">
              {t("source.github.signInTitle")}
            </Span>
            <Span className="text-sm text-muted-foreground">
              {t("source.github.signInBody")}
            </Span>
          </Div>
          <Button size="sm" className="shrink-0 gap-2" onClick={onSignIn}>
            <Github className="h-4 w-4" />
            {t("source.github.signIn")}
          </Button>
        </Div>
      )}
      {phase === "waiting" && (
        <Div className="flex flex-col gap-3">
          {code ? (
            <Div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-background px-4 py-3">
              <Div className="flex flex-col">
                <Span className="text-xs text-muted-foreground">
                  {t("source.github.codeLabel")}
                </Span>
                <Span className="selectable font-mono text-2xl font-bold tracking-widest">
                  {code.code}
                </Span>
              </Div>
              <Button
                size="sm"
                className="shrink-0 gap-2"
                onClick={async () => {
                  await copyText(code.code);
                  await bridge.openUrl(code.url);
                }}
              >
                <ExternalLink className="h-4 w-4" />
                {t("source.github.openGithub")}
              </Button>
            </Div>
          ) : null}
          <Div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            {t("source.github.waiting")}
          </Div>
        </Div>
      )}
      {phase === "signedIn" && (
        <Div className="flex flex-col gap-2">
          <Span className="flex items-center gap-2 text-sm font-medium text-success">
            <Github className="h-4 w-4" />
            {t("source.github.signedIn", { user })}
          </Span>
          <Label htmlFor="repo-name">{t("source.github.repoName")}</Label>
          <Input
            id="repo-name"
            type="text"
            value={repoName}
            spellCheck={false}
            autoComplete="off"
            className="font-mono text-sm"
            onChangeText={onRepoName}
          />
          <Span
            className={
              repoValid
                ? "text-xs text-muted-foreground"
                : "text-xs text-destructive"
            }
          >
            {repoValid
              ? t("source.github.repoHint")
              : t("source.github.repoInvalid")}
          </Span>
        </Div>
      )}
      {error && <Notice tone="error">{error}</Notice>}
    </Div>
  );
}

export function SourceScreen(): JSX.Element {
  const {
    t,
    info,
    go,
    bridge,
    folder,
    runSteps,
    installState,
    logs,
    sourceMode,
    setSourceMode,
    repoName,
    setRepoName,
    privateRepoUrl,
    setPrivateRepoUrl,
  } = useInstaller();
  const [phase, setPhase] = useState<GhPhase>("checking");
  const [ghUser, setGhUser] = useState("");
  const [ghCode, setGhCode] = useState<GhCode | null>(null);
  const [ghError, setGhError] = useState("");
  const [running, setRunning] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [githubStatus, setGithubStatus] = useState<StepStatus>(
    privateRepoUrl ? "done" : "pending",
  );
  const [failure, setFailure] = useState<{
    error: string;
    hint: string;
  } | null>(null);

  const isPrivate = sourceMode === "private";
  const existingCheckout = folder?.kind === "checkout";

  const refreshGh = useCallback(async (): Promise<void> => {
    const status = await bridge.ghStatus();
    setGhUser(status.user);
    setPhase(
      !status.installed
        ? "missing"
        : status.loggedIn
          ? "signedIn"
          : "signedOut",
    );
  }, [bridge]);

  useEffect(() => {
    if (isPrivate) {
      // oxlint-disable-next-line react/set-state-in-effect -- async gh status load on mode change, state is set after the IPC call resolves
      void refreshGh();
      return undefined;
    }
    void bridge.ghCancel();
    return undefined;
  }, [isPrivate, refreshGh, bridge]);

  useEffect(() => bridge.onGhCode(setGhCode), [bridge]);

  const choosePrivate = (): void => {
    setPhase("checking");
    setSourceMode("private");
  };

  const installGh = async (): Promise<void> => {
    setGhError("");
    setPhase("installing");
    const result = await bridge.ghInstall();
    if (!result.ok) {
      setGhError(t("source.github.installFailed", { error: result.error }));
      setPhase("missing");
      return;
    }
    await refreshGh();
  };

  const signIn = async (): Promise<void> => {
    setGhError("");
    setGhCode(null);
    setPhase("waiting");
    const result = await bridge.ghLogin();
    if (!result.ok) {
      setGhError(t("source.github.signInFailed"));
    }
    await refreshGh();
  };

  const steps = installState?.steps;
  // After a cancel the state file still says in_progress: show pending.
  const cloneStatus: StepStatus = cancelled
    ? "pending"
    : (steps?.clone ?? "pending");
  const depsStatus: StepStatus = cancelled
    ? "pending"
    : (steps?.dependencies ?? "pending");
  const transfer =
    running && cloneStatus !== "done"
      ? latestTransfer(logs, info.repoSizeMb)
      : undefined;
  const transferText = transfer
    ? transfer.minutesLeft !== undefined
      ? t("source.progress", {
          received: transfer.receivedMb,
          total: transfer.totalMb,
          speed: transfer.speedMb,
          minutes: transfer.minutesLeft,
        })
      : t("source.progressReceived", {
          received: transfer.receivedMb,
          total: transfer.totalMb,
        })
    : running && cloneStatus !== "done"
      ? t("source.preparing")
      : undefined;
  const githubNeeded = isPrivate;
  const done =
    cloneStatus === "done" &&
    depsStatus === "done" &&
    (!githubNeeded || githubStatus === "done");
  const started = running || cloneStatus !== "pending" || failure !== null;
  const canStart =
    !running &&
    (!isPrivate || (phase === "signedIn" && REPO_NAME_PATTERN.test(repoName)));

  /** Download stopped by the user: remove what this setup created. */
  const afterCancel = async (): Promise<void> => {
    if (folder && (folder.kind === "new" || folder.kind === "empty")) {
      await bridge.removePartial(folder.path);
    }
    setRunning(false);
    setCancelled(true);
  };

  const start = async (): Promise<void> => {
    if (!folder) {
      return;
    }
    setRunning(true);
    setFailure(null);
    setCancelled(false);
    const clone = await runSteps(["clone"]);
    if (clone.cancelled) {
      await afterCancel();
      return;
    }
    if (!clone.ok) {
      setRunning(false);
      setFailure({ error: clone.error, hint: clone.hint });
      return;
    }
    const dir = clone.state?.installDir || folder.path;
    if (isPrivate && githubStatus !== "done") {
      setGithubStatus("in_progress");
      const created = await bridge.ghCreate({
        installDir: dir,
        name: repoName,
      });
      if (!created.ok) {
        setGithubStatus("error");
        setRunning(false);
        setFailure({ error: created.error, hint: "" });
        return;
      }
      setGithubStatus("done");
      setPrivateRepoUrl(created.repoUrl);
    }
    const deps = await runSteps(["dependencies"], dir);
    if (deps.cancelled) {
      await afterCancel();
      return;
    }
    setRunning(false);
    if (!deps.ok) {
      setFailure({ error: deps.error, hint: deps.hint });
    }
  };

  return (
    <ScreenShell
      title={t("source.title")}
      subtitle={
        done
          ? t("source.ready")
          : running
            ? t("source.subtitleRunning")
            : t("source.subtitle")
      }
      footer={
        <>
          <Button
            variant="ghost"
            className="gap-1.5"
            disabled={running}
            onClick={() => {
              go("tools");
            }}
          >
            <ChevronLeft className="h-4 w-4" />
            {t("common.back")}
          </Button>
          {done ? (
            <Button
              size="lg"
              className="gap-2"
              onClick={() => {
                go("configure");
              }}
            >
              {t("common.continue")}
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Div className="flex items-center gap-3">
              {running && (
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => {
                    void bridge.cancelRun();
                  }}
                >
                  {t("source.cancel")}
                </Button>
              )}
              {isPrivate && !running && phase !== "signedIn" && (
                <Span className="text-sm text-muted-foreground">
                  {t("source.github.needSignIn")}
                </Span>
              )}
              {!running && (
                <Button
                  size="lg"
                  className="gap-2"
                  disabled={!canStart}
                  onClick={() => {
                    void start();
                  }}
                >
                  {failure ? (
                    <RotateCcw className="h-4 w-4" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  {failure
                    ? t("common.retry")
                    : isPrivate
                      ? t("source.startPrivate")
                      : t("source.start")}
                </Button>
              )}
            </Div>
          )}
        </>
      }
    >
      {existingCheckout && folder && (
        <Notice tone="info">
          {t("source.existing", { dir: folder.path })}
        </Notice>
      )}
      {started ? (
        <Div className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm">
          {isPrivate ? (
            <Lock className="h-4 w-4 shrink-0 text-primary" />
          ) : (
            <Globe className="h-4 w-4 shrink-0 text-primary" />
          )}
          <Span className="font-medium">
            {isPrivate
              ? t("source.summary.private", {
                  repo: privateRepoUrl || repoName,
                })
              : t("source.summary.public")}
          </Span>
        </Div>
      ) : (
        <Div className="grid gap-3">
          <ChoiceCard
            selected={!isPrivate}
            onSelect={() => {
              setSourceMode("public");
            }}
            icon={Globe}
            title={t("source.public.title")}
            body={t("source.public.body")}
            badge={t("common.recommended")}
          />
          <ChoiceCard
            selected={isPrivate}
            onSelect={choosePrivate}
            icon={Lock}
            title={t("source.private.title")}
            body={t("source.private.body")}
          >
            <GithubPanel
              phase={phase}
              user={ghUser}
              code={ghCode}
              error={ghError}
              repoName={repoName}
              onRepoName={setRepoName}
              onInstall={() => {
                void installGh();
              }}
              onSignIn={() => {
                void signIn();
              }}
            />
            {phase !== "signedIn" && phase !== "checking" && (
              <Button
                variant="link"
                size="unset"
                className="mt-3 h-auto gap-1.5 p-0 text-sm"
                onClick={() => {
                  void bridge.openUrl("https://github.com/signup");
                }}
              >
                {t("source.private.noAccount")}
                <ExternalLink className="h-3.5 w-3.5" />
              </Button>
            )}
          </ChoiceCard>
        </Div>
      )}
      {started && (
        <Div className="flex flex-col gap-3">
          <TaskRow
            t={t}
            title={t("source.tasks.clone.title")}
            body={
              cloneStatus === "done"
                ? ""
                : (transferText ?? t("source.tasks.clone.body"))
            }
            status={
              cloneStatus === "pending" && running ? "in_progress" : cloneStatus
            }
            progress={transfer ? `${transfer.percent}%` : undefined}
          />
          {githubNeeded && (
            <TaskRow
              t={t}
              title={t("source.tasks.github.title")}
              body={privateRepoUrl || t("source.tasks.github.body")}
              status={githubStatus}
              progress={undefined}
            />
          )}
          <TaskRow
            t={t}
            title={t("source.tasks.dependencies.title")}
            body={t("source.tasks.dependencies.body")}
            status={depsStatus}
          />
        </Div>
      )}
      {failure && (
        <ErrorNotice error={failure.error} hint={failure.hint} t={t} />
      )}
      {cancelled && !running && (
        <Notice tone="info">{t("source.cancelled")}</Notice>
      )}
      {done && <Notice tone="success">{t("source.ready")}</Notice>}
      {started && <LogPanel lines={logs} t={t} />}
    </ScreenShell>
  );
}
