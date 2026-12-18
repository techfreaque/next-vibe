/**
 * Full read of each picked file before a lost multipart send goes out again.
 *
 * The pre-send check reads one byte. Chrome on Android can still fail the
 * upload itself at once, before any request starts, when the picked file
 * changed or its content provider cannot deliver every byte (prod
 * 3e4e9qnqGcdAcT_q 12-18: 8.4 MB, three files, "Failed to fetch" 16 ms in,
 * no request start, and the resend failed the same way). Streaming every byte
 * names the file the browser cannot send, without holding it in memory.
 */

export interface AttachmentReadFailure {
  index: number;
  bytes: number;
  bytesRead: number;
  errorName: string | null;
}

export async function findAttachmentFailingFullRead(
  attachments: readonly File[] | null | undefined,
): Promise<AttachmentReadFailure | null> {
  if (!attachments?.length) {
    return null;
  }
  for (const [index, attachment] of attachments.entries()) {
    if (typeof attachment.stream !== "function") {
      continue;
    }
    let bytesRead = 0;
    try {
      const reader = attachment.stream().getReader();
      for (;;) {
        const chunk = await reader.read();
        if (chunk.done) {
          break;
        }
        bytesRead += chunk.value.byteLength;
      }
    } catch (error) {
      return {
        index,
        bytes: attachment.size,
        bytesRead,
        errorName: error instanceof Error ? error.name : null,
      };
    }
    if (bytesRead !== attachment.size) {
      // The provider delivered a different length than the File announced;
      // the browser's upload would not match its own Content-Length.
      return {
        index,
        bytes: attachment.size,
        bytesRead,
        errorName: "SizeMismatch",
      };
    }
  }
  return null;
}
