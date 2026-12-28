import { resolveCortexIcon } from "next-vibe/agent/cortex/_shared/roots";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import type { IconKey } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icons";
import type { JSX } from "react";

const BY_EXTENSION: readonly [RegExp, IconKey][] = [
  [/\.(png|jpe?g|webp|gif|svg|avif)$/i, "image"],
  [/\.(mp3|wav|ogg|m4a|flac)$/i, "music"],
  [/\.(mp4|webm|mov)$/i, "video"],
  [/\.(csv|xlsx?|ods)$/i, "table"],
];

function iconOf(path: string, isFolder: boolean, isOpen: boolean): IconKey {
  const depth = path.split("/").filter(Boolean).length;
  if (isFolder) {
    return (
      (depth === 1 && resolveCortexIcon(path)) ||
      (isOpen ? "folder-open" : "folder")
    );
  }
  if (path.startsWith("/gens/") || path.startsWith("/uploads/")) {
    const [, , type] = path.split("/");
    if (type === "images") {
      return "image";
    }
    if (type === "audio") {
      return "music";
    }
    if (type === "video") {
      return "video";
    }
  }
  const byExtension = BY_EXTENSION.find(([pattern]) => pattern.test(path));
  if (byExtension) {
    return byExtension[1];
  }
  const isNote =
    path.startsWith("/memories/") ||
    path.startsWith("/documents/") ||
    path.startsWith("/uploads/");
  return (!isNote && resolveCortexIcon(path)) || "file-text";
}

/** The kind of a file or folder by its shape. Never by colour. */
export function EntryIcon({
  path,
  isFolder = false,
  isOpen = false,
  className,
}: {
  path: string;
  isFolder?: boolean;
  isOpen?: boolean;
  className?: string;
}): JSX.Element {
  return (
    <Icon
      icon={iconOf(path, isFolder, isOpen)}
      className={cn("h-4 w-4 shrink-0 text-muted-foreground", className)}
    />
  );
}
