import { describe, expect, it } from "bun:test";

import { CHAT_LARGE_UPLOAD_THRESHOLD_BYTES } from "../../../chat/uploads/constants";
import { copyPickedFiles } from "./picked-file-copy";

/** A picked file whose content:// grant lapses after the first read. */
class LapsingGrantFile extends File {
  reads = 0;
  override arrayBuffer(): Promise<ArrayBuffer> {
    this.reads++;
    return this.reads === 1
      ? super.arrayBuffer()
      : Promise.reject(
          new DOMException("File is no longer readable", "NotReadableError"),
        );
  }
}

class GoneFile extends File {
  override arrayBuffer(): Promise<ArrayBuffer> {
    return Promise.reject(
      new DOMException("File is no longer readable", "NotReadableError"),
    );
  }
}

class BrokenFile extends File {
  override arrayBuffer(): Promise<ArrayBuffer> {
    return Promise.reject(new TypeError("boom"));
  }
}

const PHOTO = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46]);

describe("copyPickedFiles", () => {
  it("shows a file that is only named like a picture as a file from the start", async () => {
    const { files } = await copyPickedFiles([
      new File([new Uint8Array([0x4d, 0x5a, 0x90, 0])], "photo.jpg", {
        type: "image/jpeg",
      }),
    ]);
    expect(files[0]?.type).toBe("application/x-unknown");
    expect(files[0]?.name).toBe("photo.jpg");
  });

  it("copies the bytes at pick time, so a later lapse of the grant loses nothing", async () => {
    const picked = new LapsingGrantFile([PHOTO], "photo.jpg", {
      type: "image/jpeg",
      lastModified: 1_797_600_000_000,
    });
    const { files, gone } = await copyPickedFiles([picked]);
    expect(gone).toEqual([]);
    const [copy] = files;
    expect(copy).not.toBe(picked);
    expect(copy?.name).toBe("photo.jpg");
    expect(copy?.type).toBe("image/jpeg");
    expect(copy?.lastModified).toBe(1_797_600_000_000);
    // The original now fails, the copy still reads (send, draft, resend).
    expect(picked.arrayBuffer()).rejects.toThrow();
    expect(await copy?.bytes()).toEqual(PHOTO);
    expect(await copy?.bytes()).toEqual(PHOTO);
  });

  it("reports a file the browser cannot read even at the pick, and keeps the others", async () => {
    const ok = new File(["a"], "a.txt", { type: "text/plain" });
    const gone = new GoneFile(["bb"], "b.png", { type: "image/png" });
    const result = await copyPickedFiles([ok, gone]);
    expect(result.files.map((file) => file.name)).toEqual(["a.txt"]);
    expect(result.gone).toEqual([
      { index: 1, bytes: 2, errorName: "NotReadableError" },
    ]);
  });

  it("keeps large-upload media and other read errors as the original file", async () => {
    const video = new GoneFile(["v"], "clip.mp4", { type: "video/mp4" });
    Object.defineProperty(video, "size", {
      value: CHAT_LARGE_UPLOAD_THRESHOLD_BYTES,
    });
    const broken = new BrokenFile(["x"], "x.txt", { type: "text/plain" });
    const result = await copyPickedFiles([video, broken]);
    expect(result.files).toEqual([video, broken]);
    expect(result.gone).toEqual([]);
  });
});
