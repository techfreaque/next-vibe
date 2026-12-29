"use client";

import { useRef, useState } from "react";

import { MAX_ATTACHMENT_BYTES } from "./limits";

export interface ReadFile {
  filename: string;
  mimeType: string;
  contentBase64: string;
}

/** Reads one chosen file for an upload. A new choice drops the one before. */
export function useFileReader(onRead: (file: ReadFile | undefined) => void): {
  pick: (file: File | undefined) => void;
  pending: boolean;
  problem: "tooLarge" | "unreadable" | null;
} {
  const reader = useRef<FileReader | null>(null);
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState<"tooLarge" | "unreadable" | null>(
    null,
  );
  const pick = (file: File | undefined): void => {
    reader.current?.abort();
    reader.current = null;
    onRead(undefined);
    setPending(false);
    setProblem(null);
    if (!file) {
      return;
    }
    if (!file.size || file.size > MAX_ATTACHMENT_BYTES) {
      setProblem(file.size ? "tooLarge" : "unreadable");
      return;
    }
    const next = new FileReader();
    reader.current = next;
    setPending(true);
    next.addEventListener("loadend", () => {
      if (reader.current !== next) {
        return;
      }
      const contentBase64 =
        typeof next.result === "string" ? next.result.split(",")[1] : undefined;
      setPending(false);
      if (!contentBase64) {
        setProblem("unreadable");
        return;
      }
      onRead({
        filename: file.name,
        mimeType: file.type || "application/octet-stream",
        contentBase64,
      });
    });
    next.readAsDataURL(file);
  };
  return { pick, pending, problem };
}
