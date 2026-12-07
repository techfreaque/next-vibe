import "server-only";

import { sha256 } from "./bytes";

interface ArchiveStorageRequest {
  key: string;
  contents: Uint8Array;
  sha256: string;
  /** A null date requires a legal hold pending review. */
  retainThrough: string | null;
  legalHold: boolean;
}

interface ArchiveStorageReceipt {
  mode: "sandbox" | "compliance";
  versionId: string;
  sha256: string;
  legalHold: boolean;
  retainThrough: string | null;
}

interface TimestampReceipt {
  mode: "sandbox" | "qualified";
  sha256: string;
  /** Provider token. A qualified adapter must validate this independently. */
  token: string;
}

/** External services use pinned object versions and timestamp the digest only. */
export interface ArchiveExternalAdapter {
  preserve(
    request: ArchiveStorageRequest,
  ): Promise<ArchiveStorageReceipt | null>;
  attest(digest: string): Promise<TimestampReceipt | null>;
}

/** Isolated synthetic harness. No network, credentials, clock or persistent data. */
export class SandboxArchiveAdapter implements ArchiveExternalAdapter {
  private readonly receipts = new Map<string, ArchiveStorageReceipt>();

  async preserve(
    request: ArchiveStorageRequest,
  ): Promise<ArchiveStorageReceipt | null> {
    if (
      !request.key.startsWith("archive-sandbox/") ||
      request.sha256 !== sha256(request.contents) ||
      (!request.retainThrough && !request.legalHold)
    ) {
      return null;
    }
    const previous = this.receipts.get(request.key);
    if (previous) {
      return previous.sha256 === request.sha256 &&
        previous.legalHold === request.legalHold &&
        previous.retainThrough === request.retainThrough
        ? { ...previous }
        : null;
    }
    const receipt: ArchiveStorageReceipt = {
      mode: "sandbox",
      versionId: sha256(Buffer.from(`${request.key}\n${request.sha256}`)),
      sha256: request.sha256,
      legalHold: request.legalHold,
      retainThrough: request.retainThrough,
    };
    this.receipts.set(request.key, receipt);
    return { ...receipt };
  }

  async attest(digest: string): Promise<TimestampReceipt | null> {
    return /^[0-9a-f]{64}$/u.test(digest)
      ? { mode: "sandbox", sha256: digest, token: `archive-sandbox:${digest}` }
      : null;
  }
}
