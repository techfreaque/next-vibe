/**
 * Cortex Tree Widget (Web)
 * Tree viewer with monospace ASCII tree, mount-specific icons, and stats badges.
 */

"use client";

import { Badge } from "next-vibe/ui/components/badge";
import { Div } from "next-vibe/ui/components/div";
import { Brain } from "next-vibe/ui/components/icons/Brain";
import { FileText } from "next-vibe/ui/components/icons/FileText";
import { FolderOpen } from "next-vibe/ui/components/icons/FolderOpen";
import { MessageSquare } from "next-vibe/ui/components/icons/MessageSquare";
import { SquareCheck } from "next-vibe/ui/components/icons/SquareCheck";
import { Zap } from "next-vibe/ui/components/icons/Zap";
import { Pre } from "next-vibe/ui/components/pre";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetDisabled,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";

import { CortexNav } from "../_shared/cortex-nav";
import type definition from "./definition";

interface CustomWidgetProps {
  field: (typeof definition.GET)["fields"];
}

const MOUNT_BADGES: {
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  label: string;
  pathPrefix: string;
}[] = [
  {
    icon: Brain,
    color: "text-purple-500",
    label: "memories",
    pathPrefix: "memories/",
  },
  {
    icon: FileText,
    color: "text-blue-500",
    label: "documents",
    pathPrefix: "documents/",
  },
  {
    icon: MessageSquare,
    color: "text-cyan-500",
    label: "threads",
    pathPrefix: "threads/",
  },
  {
    icon: Zap,
    color: "text-amber-500",
    label: "skills",
    pathPrefix: "skills/",
  },
  {
    icon: SquareCheck,
    color: "text-green-500",
    label: "tasks",
    pathPrefix: "tasks/",
  },
];

export function CortexTreeWidget({
  field,
}: CustomWidgetProps): React.JSX.Element {
  const value = useWidgetValue<typeof definition.GET>();
  const children = field.children;
  const t = useWidgetTranslation<typeof definition.GET>();
  const isDisabled = useWidgetDisabled();

  const hasTree = typeof value?.tree === "string";
  const presentMounts = hasTree
    ? MOUNT_BADGES.filter((m) => value.tree.includes(m.pathPrefix))
    : [];

  return (
    <Div className="flex flex-col gap-4">
      {/* Top nav */}
      <CortexNav actions={["list", "search", "write"]} />

      {/* Form */}
      {!isDisabled && (
        <Div className="flex flex-col gap-3 p-4 border rounded-lg bg-card mx-4">
          <Div className="grid grid-cols-12 gap-4">
            <Div className="col-span-8">
              <TextFieldWidget fieldName="path" field={children.path} />
            </Div>
            <Div className="col-span-4">
              <NumberFieldWidget fieldName="depth" field={children.depth} />
            </Div>
          </Div>
          <FormAlertWidget field={{}} />
          <Div className="flex gap-2">
            <SubmitButtonWidget<typeof definition.GET>
              field={{
                text: "get.submitButton.label",
                loadingText: "get.submitButton.loadingText",
                icon: "folder-tree",
                variant: "primary",
              }}
            />
          </Div>
        </Div>
      )}

      {/* Response */}
      {hasTree && (
        <Div className="flex flex-col gap-3 px-4 pb-4">
          {/* Stats */}
          <Div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className="gap-1">
              <FileText className="h-3 w-3" />
              <Span>
                {value.totalFiles} {t("get.response.totalFiles.text")}
              </Span>
            </Badge>
            <Badge variant="outline" className="gap-1">
              <FolderOpen className="h-3 w-3" />
              <Span>
                {value.totalDirs} {t("get.response.totalDirs.text")}
              </Span>
            </Badge>
            {value.complete === false && (
              <Badge variant="outline">
                <Span>{t("get.response.complete.partial")}</Span>
              </Badge>
            )}
            {presentMounts.map((mount) => {
              const MountIcon = mount.icon;
              return (
                <Badge key={mount.label} variant="outline" className="gap-1">
                  <MountIcon className={`h-3 w-3 ${mount.color}`} />
                  <Span>{mount.label}</Span>
                </Badge>
              );
            })}
          </Div>

          {/* Tree */}
          <Div className="rounded-lg border bg-muted/30 overflow-auto max-h-[600px]">
            <Pre className="p-4 text-sm font-mono whitespace-pre">
              {value.tree}
            </Pre>
          </Div>
        </Div>
      )}
    </Div>
  );
}
