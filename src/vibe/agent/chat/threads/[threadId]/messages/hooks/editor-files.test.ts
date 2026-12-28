import { describe, expect, it } from "bun:test";

import { EditorFiles, expectedFiles } from "./editor-files";

const file = (name: string): File => new File([name], name);
const namesOf = (files: File[]): string[] => files.map(({ name }) => name);

describe("the files of a message that is being edited", () => {
  it("waits for a picture that is still loading when the edit is sent", async () => {
    const shown: string[][] = [];
    const files = new EditorFiles((next) => shown.push(namesOf(next)));
    const download = Promise.withResolvers<File[]>();
    files.load(1, () => download.promise);
    const sent = files.ready();
    download.resolve([file("photo.jpg")]);
    const { files: ready, missing } = await sent;
    expect(namesOf(ready)).toEqual(["photo.jpg"]);
    expect(missing).toBe(0);
    expect(shown).toEqual([["photo.jpg"]]);
  });

  it("keeps a file the person added while the others were loading", async () => {
    const files = new EditorFiles(() => undefined);
    const download = Promise.withResolvers<File[]>();
    files.load(1, () => download.promise);
    files.update((previous) => [...previous, file("new.pdf")]);
    download.resolve([file("photo.jpg")]);
    expect(namesOf((await files.ready()).files)).toEqual(["photo.jpg", "new.pdf"]);
  });

  it("does not bring a removed file back when the row changes", async () => {
    const files = new EditorFiles(() => undefined);
    files.load(1, async () => [file("photo.jpg")]);
    await files.ready();
    files.update([]);
    files.load(1, async () => [file("photo.jpg")]);
    expect((await files.ready()).files).toEqual([]);
  });

  it("loads the files of a row that got them only after the editor opened", async () => {
    const files = new EditorFiles(() => undefined);
    files.load(0, async () => []);
    files.load(1, async () => [file("photo.jpg")]);
    expect(namesOf((await files.ready()).files)).toEqual(["photo.jpg"]);
  });

  it("says once that a file could not be read", async () => {
    const files = new EditorFiles(() => undefined);
    files.load(2, async () => [file("photo.jpg")]);
    expect((await files.ready()).missing).toBe(1);
    expect((await files.ready()).missing).toBe(0);
  });

  it("expects no file the browser storage already dropped", () => {
    const base = { id: "a", filename: "a.jpg", mimeType: "image/jpeg", size: 1 };
    expect(
      expectedFiles({
        metadata: {
          attachments: [
            { ...base, url: "/file" },
            { ...base, url: "", data: "YQ==" },
            { ...base, url: "" },
          ],
        },
      }),
    ).toBe(2);
  });
});
