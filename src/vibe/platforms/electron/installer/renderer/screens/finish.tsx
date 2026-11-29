/**
 * Finish: open the running instance on its sign-in page, see the admin
 * login, stop it, or close the installer (the server keeps running).
 */

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { CheckCircle } from "next-vibe/ui/components/icons/CheckCircle";
import { ExternalLink } from "next-vibe/ui/components/icons/ExternalLink";
import { FolderOpen } from "next-vibe/ui/components/icons/FolderOpen";
import { StopCircle } from "next-vibe/ui/components/icons/StopCircle";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";
import { useState } from "react";

import { AutostartToggle } from "../autostart-toggle";
import { CopyField, Notice, ScreenShell } from "../components";
import { appAddress, appLoginUrl, DEFAULT_PORT, useInstaller } from "../store";

export function FinishScreen(): JSX.Element {
  const { t, locale, bridge, installState, folder, privateRepoUrl, config } =
    useInstaller();
  const [stopped, setStopped] = useState(false);
  const port = installState?.port ?? DEFAULT_PORT;
  const dir = installState?.installDir || folder?.path || "";

  const rows: { label: string; value: string }[] = [
    { label: t("finish.address"), value: appAddress(port) },
  ];
  if (!config.keep && config.adminEmail) {
    rows.push({ label: t("finish.adminLogin"), value: config.adminEmail });
  }
  rows.push({ label: t("finish.folder"), value: dir });
  if (privateRepoUrl) {
    rows.push({ label: t("finish.privateRepo"), value: privateRepoUrl });
  }

  return (
    <ScreenShell
      title={t("finish.title")}
      subtitle={t("finish.subtitle")}
      footer={
        <>
          <Button
            variant="ghost"
            onClick={() => {
              void bridge.quit();
            }}
          >
            {t("finish.close")}
          </Button>
          <Div className="flex gap-2">
            <Button
              variant="outline"
              size="lg"
              className="gap-2"
              disabled={!dir}
              onClick={() => {
                void bridge.openFolder(dir);
              }}
            >
              <FolderOpen className="h-4 w-4" />
              {t("finish.openFolder")}
            </Button>
            <Button
              size="lg"
              className="gap-2"
              disabled={stopped}
              onClick={() => {
                void bridge.openUrl(
                  appLoginUrl(
                    port,
                    locale,
                    config.keep ? "" : config.adminEmail,
                  ),
                );
              }}
            >
              <ExternalLink className="h-4 w-4" />
              {t("finish.open")}
            </Button>
          </Div>
        </>
      }
    >
      {stopped ? (
        <Notice tone="info">{t("finish.stopped")}</Notice>
      ) : (
        <Div className="flex items-start gap-3 rounded-xl border border-success/40 bg-success/5 px-4 py-3">
          <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-success" />
          <Span className="text-sm text-muted-foreground">
            {t("finish.background")}
          </Span>
        </Div>
      )}
      <AutostartToggle />
      <Div className="flex flex-col gap-3">
        {rows.map((row) => (
          <Div key={row.label} className="flex flex-col gap-1.5">
            <Span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {row.label}
            </Span>
            <CopyField value={row.value} t={t} />
          </Div>
        ))}
      </Div>
      {!stopped && (
        <Button
          variant="outline"
          size="sm"
          className="gap-2 self-start"
          onClick={async () => {
            const result = await bridge.stopServer(dir);
            setStopped(result.ok);
          }}
        >
          <StopCircle className="h-3.5 w-3.5" />
          {t("finish.stop")}
        </Button>
      )}
    </ScreenShell>
  );
}
