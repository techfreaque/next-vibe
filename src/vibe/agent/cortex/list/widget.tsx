/**
 * Cortex List Widget (Web)
 * Interactive file explorer - click folders to navigate, click files to open via read endpoint.
 */

"use client";

import { formatRelativeDate } from "next-vibe/core/i18n/core/language-utils";
import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Brain } from "next-vibe/ui/components/icons/Brain";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { FolderOpen } from "next-vibe/ui/components/icons/FolderOpen";
import { Home } from "next-vibe/ui/components/icons/Home";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";

import { AutomaticMediaHint, CortexNav } from "../_shared/cortex-nav";
import { formatBytes } from "../_shared/format-bytes";
import { CortexProtectionToggle } from "../_shared/protection-toggle";
import {
  cortexFolderName,
  foldersTo,
  resolveCortexIcon,
} from "../_shared/roots";
import type definition from "./definition";

export function CortexListWidget(): React.JSX.Element {
  const value = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const onSubmit = useWidgetOnSubmit();
  const navigation = useWidgetNavigation();

  const entries = value?.entries ?? [];
  const currentPath = value?.responsePath ?? "/";
  const crumbs = ["/", ...foldersTo(currentPath)];
  const locale = useWidgetLocale();

  function navigateToFolder(path: string): void {
    form?.setValue("path", path);
    onSubmit?.();
  }

  async function openFile(filePath: string): Promise<void> {
    const readDef = await import("../read/definition");
    navigation.push(readDef.default.GET, { data: { path: filePath } });
  }

  return (
    <Div className="flex flex-col">
      {/* Top nav */}
      <CortexNav
        path={currentPath !== "/" ? currentPath : undefined}
        actions={
          value?.writable ? ["search", "tree", "write"] : ["search", "tree"]
        }
        actionData={{
          search: { path: currentPath },
          tree: { path: currentPath },
          write: { path: `${currentPath}/new-file.md` },
        }}
      />
      <AutomaticMediaHint path={currentPath} />

      {/* Breadcrumb */}
      <Div className="flex items-center gap-1 px-4 py-3 border-b border-border/50 text-sm overflow-x-auto">
        {crumbs.map((folder, i) => (
          <Div key={folder} className="flex items-center gap-1 shrink-0">
            {i > 0 && (
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
            )}
            {i === 0 ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigateToFolder("/")}
                aria-label={t("get.widget.rootFolder")}
                title={t("get.widget.rootFolder")}
                className="h-auto p-0 text-muted-foreground hover:text-foreground hover:bg-transparent"
              >
                <Home className="h-3.5 w-3.5" />
              </Button>
            ) : i === crumbs.length - 1 ? (
              <Span className="text-foreground font-medium">
                {cortexFolderName(folder, locale)}
              </Span>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigateToFolder(folder)}
                className="h-auto p-0 text-muted-foreground hover:text-foreground hover:bg-transparent"
              >
                {cortexFolderName(folder, locale)}
              </Button>
            )}
          </Div>
        ))}
        <Div className="ml-auto shrink-0 flex items-center gap-2">
          {value?.writable &&
            (currentPath.startsWith("/memories") ||
              currentPath.startsWith("/documents")) && (
              <CortexProtectionToggle
                path={currentPath}
                initialMode={value.protectionMode}
                compact
              />
            )}
          {value?.complete === false && (
            <Span className="text-xs text-muted-foreground">
              {t("get.response.complete.partial")}
            </Span>
          )}
          <Badge variant="outline" className="text-xs font-mono">
            {value?.total ?? 0} {t("get.response.total.text")}
          </Badge>
        </Div>
      </Div>

      {/* Entry list */}
      {!value ? (
        <Div className="flex flex-col items-center justify-center py-20 text-muted-foreground gap-2">
          <Brain className="h-8 w-8 opacity-30" />
          <Span className="text-sm">{t("get.submitButton.loadingText")}</Span>
        </Div>
      ) : entries.length === 0 ? (
        <Div className="flex flex-col items-center justify-center py-20 text-muted-foreground gap-2">
          <FolderOpen className="h-8 w-8 opacity-30" />
          <Span className="text-sm">{t("get.emptyState")}</Span>
        </Div>
      ) : (
        <Div className="divide-y divide-border/40">
          {entries.map((entry) => {
            const isDir =
              entry.nodeType === "dir" ||
              entry.nodeType === "enums.nodeType.dir";
            const rootIcon =
              currentPath === "/"
                ? resolveCortexIcon(entry.entryPath)
                : undefined;

            const isNativeEntry =
              entry.entryPath.startsWith("/memories/") ||
              entry.entryPath.startsWith("/documents/");

            return (
              <Div
                key={entry.entryPath}
                className="flex items-center hover:bg-muted/40"
              >
                <Button
                  variant="ghost"
                  onClick={() => {
                    if (isDir) {
                      navigateToFolder(entry.entryPath);
                    } else {
                      void openFile(entry.entryPath);
                    }
                  }}
                  className="flex-1 min-w-0 h-auto flex items-center gap-3 px-4 py-3 justify-start rounded-none hover:bg-transparent"
                >
                  <Icon
                    icon={rootIcon ?? (isDir ? "folder" : "file-text")}
                    className="h-4 w-4 shrink-0 text-muted-foreground"
                  />
                  <Span
                    className="min-w-0 flex-1 truncate text-left text-sm font-medium"
                    title={entry.entryPath}
                  >
                    {isDir
                      ? cortexFolderName(
                          entry.entryPath,
                          locale,
                          entry.title ?? entry.name,
                        )
                      : entry.name}
                  </Span>

                  {/* Meta */}
                  <Div className="flex items-center gap-3 shrink-0">
                    {entry.size !== null && entry.size > 0 && (
                      <Span className="text-xs text-muted-foreground tabular-nums">
                        {formatBytes(entry.size)}
                      </Span>
                    )}
                    {entry.updatedAt && (
                      <Span className="text-xs text-muted-foreground">
                        {formatRelativeDate(entry.updatedAt, locale)}
                      </Span>
                    )}
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
                  </Div>
                </Button>
                {isNativeEntry && (
                  <Div className="pr-3 shrink-0">
                    <CortexProtectionToggle
                      path={entry.entryPath}
                      initialMode={entry.protectionMode}
                      compact
                    />
                  </Div>
                )}
              </Div>
            );
          })}
        </Div>
      )}
    </Div>
  );
}
