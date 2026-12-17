/** Decode SSE events across body reads, normalizing the three line endings. */
export class SseEventDecoder {
  private readonly decoder = new TextDecoder();
  private buffer = "";
  private skipLeadingLf = false;

  get pendingChars(): number {
    return this.buffer.length;
  }

  *read(bytes?: Uint8Array): Generator<string> {
    let text = this.decoder.decode(bytes, { stream: bytes !== undefined });
    if (text !== "") {
      if (this.skipLeadingLf && text.startsWith("\n")) {
        text = text.slice(1);
      }
      this.skipLeadingLf = text.endsWith("\r");
      this.buffer += text.replaceAll(/\r\n?/g, "\n");
    }
    let boundary = this.buffer.indexOf("\n\n");
    while (boundary !== -1) {
      const end = boundary + 2;
      const event = this.buffer.slice(0, end);
      this.buffer = this.buffer.slice(end);
      yield event;
      boundary = this.buffer.indexOf("\n\n");
    }
    if (bytes === undefined && this.buffer.trim() !== "") {
      // Some providers omit the final blank line. The SDK needs it to
      // dispatch the same final event as the wrapper.
      const event = this.buffer;
      this.buffer = "";
      yield `${event}\n\n`;
    }
  }
}

export function sseEventData(event: string): string {
  return event
    .split("\n")
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice(5).replace(/^ /, ""))
    .join("\n")
    .trim();
}
