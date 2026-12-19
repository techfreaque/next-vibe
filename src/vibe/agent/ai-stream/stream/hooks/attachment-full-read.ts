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

/**
 * Reads every picked file whole and returns in-memory copies to resend, or
 * the first file the browser cannot read. The copies matter on Android
 * WebViews (in-app browsers): the page reads a picked file, yet the upload of
 * the same file fails at once with no request start, on the first send and on
 * a resend of the same File (prod kFmo4rJKgq-5Ab6F 12-19: Twitter's in-app
 * browser, 1.1 MB, "Failed to fetch" 142 ms in, both attempts). Bytes the
 * page holds upload without the provider. Copies stay within the send's body
 * limit, which the composer enforced before the first send.
 */
export async function readAttachmentsForResend(
  attachments: readonly File[] | null | undefined,
): Promise<
  | { failure: AttachmentReadFailure; copies: null }
  | { failure: null; copies: File[] }
> {
  const copies: File[] = [];
  for (const [index, attachment] of (attachments ?? []).entries()) {
    if (typeof attachment.stream !== "function") {
      copies.push(attachment);
      continue;
    }
    const chunks: Uint8Array<ArrayBuffer>[] = [];
    let bytesRead = 0;
    try {
      const reader = attachment.stream().getReader();
      for (;;) {
        const chunk = await reader.read();
        if (chunk.done) {
          break;
        }
        bytesRead += chunk.value.byteLength;
        chunks.push(chunk.value);
      }
    } catch (error) {
      return {
        failure: {
          index,
          bytes: attachment.size,
          bytesRead,
          errorName: error instanceof Error ? error.name : null,
        },
        copies: null,
      };
    }
    if (bytesRead !== attachment.size) {
      // The provider delivered a different length than the File announced;
      // the browser's upload would not match its own Content-Length.
      return {
        failure: {
          index,
          bytes: attachment.size,
          bytesRead,
          errorName: "SizeMismatch",
        },
        copies: null,
      };
    }
    copies.push(
      new File(chunks, attachment.name, {
        type: attachment.type,
        lastModified: attachment.lastModified,
      }),
    );
  }
  return { failure: null, copies };
}
