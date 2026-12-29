import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "next-vibe/ui/components/alert-dialog";
import { Button } from "next-vibe/ui/components/button";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import { Div } from "next-vibe/ui/components/div";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Play } from "next-vibe/ui/components/icons/Play";
import { Trash2 } from "next-vibe/ui/components/icons/Trash2";
import { Span } from "next-vibe/ui/components/span";
import { useState } from "react";

import type { CronQueueTask } from "../definition";
import type { CronQueueT } from "../i18n";

export function BulkToolbar({
  selectedTasks,
  totalCount,
  allSelected,
  isBulkLoading,
  actionsDisabled,
  onSelectAll,
  onClearSelection,
  onBulkEnable,
  onReviewAction,
  t,
}: {
  selectedTasks: CronQueueTask[];
  totalCount: number;
  allSelected: boolean;
  isBulkLoading: boolean;
  actionsDisabled: boolean;
  onSelectAll: () => void;
  onClearSelection: () => void;
  onBulkEnable: () => void;
  onReviewAction: (action: "disable" | "run" | "delete") => void;
  t: CronQueueT;
}): React.JSX.Element {
  const [review, setReview] = useState<"disable" | "run" | "delete" | null>(
    null,
  );
  const selectedCount = selectedTasks.length;
  const reviewLabel = t(
    review === "disable"
      ? "widget.bulk.disable"
      : review === "run"
        ? "widget.bulk.runNow"
        : "widget.bulk.delete",
  );
  const reviewDescription =
    review === "disable"
      ? t("widget.bulk.confirmDisable")
      : review === "run"
        ? t("widget.bulk.confirmRun")
        : t("widget.bulk.confirmDelete");
  return (
    <Div className="flex flex-wrap items-center gap-2 rounded-md border bg-muted/40 p-2">
      {/* Checkbox + count */}
      <Div className="flex items-center gap-2">
        <Checkbox
          checked={allSelected}
          disabled={actionsDisabled}
          onCheckedChange={allSelected ? onClearSelection : onSelectAll}
          aria-label={
            allSelected
              ? t("widget.bulk.clearSelection")
              : t("widget.bulk.selectAll")
          }
        />
        <Span className="text-xs font-medium text-primary">
          {t("widget.bulk.selected").replace("{count}", String(selectedCount))}
        </Span>
        <Span className="text-xs text-muted-foreground">/ {totalCount}</Span>
      </Div>

      {/* Action buttons */}
      <Div className="flex items-center gap-1 flex-wrap">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-7 px-2.5 text-xs gap-1.5"
          onClick={onBulkEnable}
          disabled={actionsDisabled}
        >
          {t("widget.bulk.enable")}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-7 px-2.5 text-xs gap-1.5"
          onClick={() => setReview("disable")}
          disabled={actionsDisabled}
        >
          {t("widget.bulk.disable")}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-7 px-2.5 text-xs gap-1.5 text-success hover:text-success/80 border-success/30 hover:border-success/50"
          onClick={() => setReview("run")}
          disabled={actionsDisabled}
        >
          <Play className="h-3 w-3" />
          {t("widget.bulk.runNow")}
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-7 px-2.5 text-xs gap-1.5 text-destructive hover:text-destructive border-destructive/30 hover:border-destructive/50"
          disabled={actionsDisabled}
          onClick={() => setReview("delete")}
        >
          <Trash2 className="h-3 w-3" />
          {t("widget.bulk.delete")}
        </Button>
        <AlertDialog
          open={review !== null}
          onOpenChange={(open) => {
            if (!open) {
              setReview(null);
            }
          }}
        >
          <AlertDialogContent className="max-w-[calc(100%-2rem)] sm:max-w-lg">
            <AlertDialogHeader>
              <AlertDialogTitle>
                {review === "delete"
                  ? t("widget.bulk.confirmDeleteTitle")
                  : reviewLabel}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {reviewDescription}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <Div className="max-h-40 overflow-y-auto">
              {selectedTasks.map((task) => (
                <Div key={task.id} className="text-sm [overflow-wrap:anywhere]">
                  {task.displayName}
                </Div>
              ))}
            </Div>
            <AlertDialogFooter>
              <AlertDialogCancel>{t("widget.bulk.cancel")}</AlertDialogCancel>
              <AlertDialogAction
                disabled={actionsDisabled}
                className={
                  review === "delete"
                    ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    : undefined
                }
                onClick={() => {
                  if (review) {
                    onReviewAction(review);
                  }
                }}
              >
                {reviewLabel}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Div>

      {/* Loading indicator */}
      {isBulkLoading && (
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground ml-auto" />
      )}

      {/* Clear selection */}
      {!isBulkLoading && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-xs text-muted-foreground ml-auto"
          onClick={onClearSelection}
        >
          {t("widget.bulk.clearSelection")}
        </Button>
      )}
    </Div>
  );
}
