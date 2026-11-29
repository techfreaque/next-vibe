/**
 * Folder: where the checkout goes. Never overwrites unrelated files.
 */

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { FolderOpen } from "next-vibe/ui/components/icons/FolderOpen";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";
import { useEffect, useState } from "react";

import type { FolderKind } from "../../protocol";
import { Notice, ScreenShell } from "../components";
import { useInstaller } from "../store";

const OK_KINDS: FolderKind[] = ["new", "empty", "checkout"];

export function FolderScreen(): JSX.Element {
  const { t, info, bridge, go, folder, setFolder } = useInstaller();
  const [value, setValue] = useState(folder?.path ?? info.defaultDir);

  useEffect(() => {
    let cancelled = false;
    const check = async (): Promise<void> => {
      const result = await bridge.checkFolder(value);
      if (!cancelled) {
        setFolder(result);
      }
    };
    const timer = setTimeout(() => {
      void check();
    }, 150);
    return (): void => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [bridge, value, setFolder]);

  const ok = folder !== null && OK_KINDS.includes(folder.kind);
  const separator = info.platform === "win32" ? "\\" : "/";
  const suggestion = `${folder?.path ?? value}${separator}next-vibe`;

  return (
    <ScreenShell
      title={t("folder.title")}
      subtitle={t("folder.subtitle")}
      footer={
        <>
          <Button
            variant="ghost"
            className="gap-1.5"
            onClick={() => {
              go("welcome");
            }}
          >
            <ChevronLeft className="h-4 w-4" />
            {t("common.back")}
          </Button>
          <Button
            size="lg"
            className="gap-2"
            disabled={!ok}
            onClick={() => {
              go("tools");
            }}
          >
            {t("common.continue")}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </>
      }
    >
      <Div className="flex flex-col gap-2">
        <Label htmlFor="install-dir">{t("folder.label")}</Label>
        <Div className="flex gap-2">
          <Input
            id="install-dir"
            type="text"
            value={value}
            spellCheck={false}
            autoComplete="off"
            className="h-11 font-mono text-sm"
            onChangeText={setValue}
          />
          <Button
            variant="outline"
            size="lg"
            className="h-11 shrink-0 gap-2 px-4"
            onClick={async () => {
              const picked = await bridge.pickFolder({
                title: t("folder.pickerTitle"),
                current: value,
              });
              if (picked) {
                setValue(picked);
              }
            }}
          >
            <FolderOpen className="h-4 w-4" />
            {t("folder.browse")}
          </Button>
        </Div>
      </Div>
      {folder && (
        <Notice tone={ok ? "success" : "error"}>
          <Span>{t(`folder.status.${folder.kind}`)}</Span>
          {folder.kind === "occupied" && (
            <Button
              variant="outline"
              size="sm"
              className="mt-1 self-start bg-card"
              onClick={() => {
                setValue(suggestion);
              }}
            >
              {t("folder.useInside")}
            </Button>
          )}
          {folder.kind === "occupied" && (
            <Span className="selectable break-all font-mono text-xs text-muted-foreground">
              {suggestion}
            </Span>
          )}
        </Notice>
      )}
    </ScreenShell>
  );
}
