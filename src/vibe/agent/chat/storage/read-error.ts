import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EndpointLogger } from "next-vibe/logger/types";

export function logChatStorageReadFailure(
  operation: string,
  errorCode: string,
  logger = createEndpointLogger(false, defaultLocale),
): void {
  logger.error("Chat storage read failed", { operation, errorCode });
}

export function logChatFilesystemReadFailure(
  operation: string,
  error: Error | undefined,
  logger?: EndpointLogger,
): void {
  const code = error instanceof Error && "code" in error ? error.code : null;
  if (code === "ENOENT") {
    return;
  }
  const errorCode =
    typeof code === "string" &&
    /^(?:EACCES|EAGAIN|EBADF|EBUSY|EFAULT|EINTR|EINVAL|EIO|EISDIR|ELOOP|EMFILE|ENAMETOOLONG|ENFILE|ENOMEM|ENOTDIR|ENXIO|EOVERFLOW|EPERM|ESTALE|ETIMEDOUT)$/.test(
      code,
    )
      ? code
      : "UNKNOWN";
  logChatStorageReadFailure(operation, errorCode, logger);
}
