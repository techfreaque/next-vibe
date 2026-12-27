/**
 * A file on its way into a model request, in the form it arrived in.
 *
 * Stored files arrive as bytes, incognito uploads as base64. The other form is
 * made on first use and kept: reading a stored photo used to encode all of it
 * to base64, decode that once to measure and once to shrink it, and only then
 * encode the small result that is sent. Each round fills fresh memory, and on
 * a busy host the kernel needs up to 65 us per 4 KB page of it, on the thread
 * that serves every other request (prod 2026-12-27).
 */
export class InlineMedia {
  private constructor(
    private encoded: string | undefined,
    private decoded: Buffer | undefined,
  ) {}

  static fromBase64(base64: string): InlineMedia {
    return new InlineMedia(base64, undefined);
  }

  static fromBytes(bytes: Buffer): InlineMedia {
    return new InlineMedia(undefined, bytes);
  }

  get bytes(): Buffer {
    return (this.decoded ??= Buffer.from(this.encoded ?? "", "base64"));
  }

  get base64(): string {
    return (this.encoded ??= this.bytes.toString("base64"));
  }

  /** Size of the file, without making either form. */
  get byteLength(): number {
    return this.decoded === undefined
      ? Buffer.byteLength(this.encoded ?? "", "base64")
      : this.decoded.byteLength;
  }

  /** The first bytes, enough for every signature in image-media-type.ts. */
  get head(): Uint8Array {
    return (
      this.decoded?.subarray(0, 12) ??
      Buffer.from((this.encoded ?? "").slice(0, 16), "base64")
    );
  }
}

const attached = new WeakMap<WeakKey, InlineMedia>();

/**
 * Give an attachment of the running turn its file. `data` still reads as
 * base64, encoded when something asks for it, and a copy of the attachment
 * carries that string.
 */
export function attachInlineMedia<TAttachment extends { data?: string }>(
  attachment: TAttachment,
  bytes: Buffer,
): TAttachment {
  const media = InlineMedia.fromBytes(bytes);
  attached.set(attachment, media);
  return Object.defineProperty(attachment, "data", {
    get: () => media.base64,
    enumerable: true,
    configurable: true,
  });
}

/** The file an attachment carries itself, or null when it is only linked. */
export function inlineMediaOf(attachment: {
  data?: string;
}): InlineMedia | null {
  return (
    attached.get(attachment) ??
    (attachment.data ? InlineMedia.fromBase64(attachment.data) : null)
  );
}
