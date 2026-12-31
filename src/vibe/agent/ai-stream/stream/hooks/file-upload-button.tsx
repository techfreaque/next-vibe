"use client";

/**
 * File Upload Button Component
 * Allows users to attach files to chat messages
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Paperclip } from "next-vibe/ui/components/icons/Paperclip";
import { X } from "next-vibe/ui/components/icons/X";
import {
  Input,
  type InputChangeEvent,
  type InputRefObject,
} from "next-vibe/ui/components/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "next-vibe/ui/components/popover";
import { Span } from "next-vibe/ui/components/span";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "next-vibe/ui/components/tooltip";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { toast } from "next-vibe/ui/hooks/use-toast";
import type { JSX } from "react";
import { memo, useRef, useState } from "react";

import { withDeclaredFileType } from "../../../chat/incognito/file-type-from-name";
import { isAllowedFileType } from "../../../chat/incognito/file-utils";
import { scopedTranslation as aiStreamScopedTranslation } from "../i18n";
import { copyPickedFiles } from "./picked-file-copy";

interface FileUploadButtonProps {
  disabled?: boolean;
  locale: CountryLanguage;
  attachments: File[];
  onFilesSelected: (
    files: File[] | ((prev: File[]) => File[]),
  ) => boolean | void;
  onRemoveFile: (index: number) => void;
  shouldPreviewSelection?: (files: readonly File[]) => boolean;
  /** Dynamic accept attribute based on model capabilities and env availability */
  accept?: string;
}

const DEFAULT_ACCEPT =
  "image/jpeg,image/png,image/gif,image/webp,image/svg+xml,audio/*,video/*,application/pdf,text/*,.doc,.docx,.xls,.xlsx";

export const FileUploadButton = memo(function FileUploadButton({
  disabled,
  locale,
  attachments,
  onFilesSelected,
  onRemoveFile,
  shouldPreviewSelection,
  accept = DEFAULT_ACCEPT,
}: FileUploadButtonProps): JSX.Element {
  const { t } = aiStreamScopedTranslation.scopedT(locale);
  const logger = useLogger();
  const fileInputRef = useRef<InputRefObject>(null);
  const [popoverOpen, setPopoverOpen] = useState(false);

  const handleFileSelect = (e: InputChangeEvent<"file">): void => {
    const files = [...(e.target.files || [])];
    if (files.length === 0) {
      return;
    }
    void selectFiles(files);
  };

  const selectFiles = async (files: File[]): Promise<void> => {
    const validFiles: File[] = [];
    const invalidFiles: string[] = [];

    for (const file of files) {
      const typed = withDeclaredFileType(file);
      if (typed && isAllowedFileType(typed.type)) {
        validFiles.push(typed);
      } else {
        invalidFiles.push(file.name);
      }
    }

    if (invalidFiles.length > 0) {
      toast({
        description: t("route.errors.fileTypeNotAllowed", {
          fileType: invalidFiles.join(", "),
        }),
        variant: "destructive",
      });
    }

    if (validFiles.length > 0) {
      // Read the bytes now, while the picker's grant is fresh: a send
      // minutes later must not re-read an Android content:// file.
      const { files: copies, gone } = await copyPickedFiles(validFiles);
      if (gone.length > 0) {
        logger.info(OperationalOutcome.CHAT_ATTACHMENT_FILE_GONE, {
          stage: "pick",
          errorName: gone[0]?.errorName ?? null,
          goneCount: gone.length,
          attachmentBytes: gone.reduce((bytes, file) => bytes + file.bytes, 0),
          attachmentCount: validFiles.length,
        });
        toast({
          description: t("input.attachments.unreadableAtPick"),
          variant: "destructive",
        });
      }
      const accepted =
        copies.length > 0
          ? onFilesSelected((prev) => [...prev, ...copies])
          : false;
      setPopoverOpen(
        accepted !== false && (shouldPreviewSelection?.(copies) ?? true),
      );
    }

    // Reset input to allow selecting the same file again
    if (fileInputRef.current?.value) {
      fileInputRef.current.value = "";
    }
  };

  const handleButtonClick = (): void => {
    if (attachments.length > 0) {
      // If files attached, toggle popover
      setPopoverOpen(!popoverOpen);
    } else {
      // If no files, open file picker
      fileInputRef.current?.click?.();
    }
  };

  return (
    <>
      <Input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        accept={`${accept},.rc`}
        onChange={handleFileSelect}
        onFileReadError={() =>
          toast({
            description: t("input.attachments.unreadable"),
            variant: "destructive",
          })
        }
        disabled={disabled}
      />

      {attachments.length > 0 ? (
        <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              onClick={handleButtonClick}
              disabled={disabled}
              className="h-8 w-8 @sm:h-9 @sm:w-9 relative"
              title={t("input.attachments.uploadFile")}
            >
              <Paperclip className="h-4 w-4" />
              <Div className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center font-semibold">
                {attachments.length}
              </Div>
            </Button>
          </PopoverTrigger>
          <PopoverContent
            className="w-80 p-3"
            align="start"
            side="top"
            sideOffset={8}
          >
            <Div className="space-y-2">
              <Div className="flex items-center justify-between">
                <Span className="text-sm font-semibold">
                  {t("input.attachments.attachedFiles")} ({attachments.length})
                </Span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    fileInputRef.current?.click?.();
                  }}
                  className="h-7 text-xs"
                >
                  {t("input.attachments.addMore")}
                </Button>
              </Div>
              <Div className="space-y-1.5 max-h-60 overflow-y-auto">
                {attachments.map((file, index) => (
                  <Div
                    key={index}
                    className="flex items-center gap-2 px-2 py-1.5 bg-muted rounded hover:bg-muted/70 transition-colors"
                  >
                    <Paperclip className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    <Div className="flex-1 min-w-0">
                      <Div className="text-sm truncate">{file.name}</Div>
                      <Div className="text-xs text-muted-foreground">
                        {(file.size / 1024).toFixed(1)} KB
                      </Div>
                    </Div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      title={t("input.attachments.removeFile", {
                        name: file.name,
                      })}
                      onClick={() => onRemoveFile(index)}
                      className="h-6 w-6 shrink-0 hover:text-destructive"
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </Div>
                ))}
              </Div>
            </Div>
          </PopoverContent>
        </Popover>
      ) : (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                onClick={handleButtonClick}
                disabled={disabled}
                className="h-8 w-8 @sm:h-9 @sm:w-9"
                aria-label={t("input.attachments.uploadFile")}
              >
                <Paperclip className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{t("input.attachments.uploadFile")}</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}
    </>
  );
});
