import { describe, expect, it } from "bun:test";

import { decodeAttachmentText } from "../../ai-stream/repository/context/attachment-text";
import { isAllowedFileType, UNKNOWN_FILE_TYPE } from "./file-utils";
import {
  DOCUMENT_ACCEPT,
  fileExtensionFromName,
  mimeTypeFromFileName,
  refusedFileKey,
  withDeclaredFileType,
  withHandledFileType,
} from "./file-type-from-name";

describe("withDeclaredFileType", () => {
  it("names typeless and generic octet-stream files from an allowlisted extension", () => {
    const typed = withDeclaredFileType(new File(["# hi"], "notes.MD"));
    expect(typed?.type).toBe("text/markdown");
    expect(typed?.name).toBe("notes.MD");
    expect(typed?.size).toBe(4);

    const octet = withDeclaredFileType(
      new File(["a,b"], "table.csv", { type: "application/octet-stream" }),
    );
    expect(octet?.type).toBe("text/csv");
    expect(octet?.name).toBe("table.csv");
  });

  it("offers in the picker what the chat reads, and no media a model may refuse", () => {
    const offered = DOCUMENT_ACCEPT.split(",");
    for (const ending of [".json", ".ts", ".yaml", ".rc", ".md", ".docx"]) {
      expect(offered).toContain(ending);
    }
    for (const ending of [".zip", ".exe", ".png", ".mp3", ".mp4"]) {
      expect(offered).not.toContain(ending);
    }
  });

  it("extracts safe lowercase alphanumeric extensions only", () => {
    expect(fileExtensionFromName("notes.MD")).toBe("md");
    expect(fileExtensionFromName("README")).toBeNull();
    expect(fileExtensionFromName("weird.file name")).toBeNull();
  });

  it("keeps declared types and drops files nothing identifies", () => {
    const declared = new File(["x"], "a.bin", { type: "image/png" });
    expect(withDeclaredFileType(declared)).toBe(declared);
    expect(withDeclaredFileType(new File(["x"], "a.bin"))).toBeUndefined();
    expect(withDeclaredFileType(new File(["x"], "README"))).toBeUndefined();
  });

  it("undoes the type Bun's form parser guesses from the file name", async () => {
    const picked = ["index.php", "main.ts", "data.json", "lib.rs", "app.py"];
    const form = new FormData();
    for (const name of picked) {
      form.append("file", new File(["x"], name, { type: "text/plain" }));
    }
    const received = (await new Response(form).formData()).getAll("file");
    const types = received.map((file) =>
      file instanceof File ? withDeclaredFileType(file)?.type : undefined,
    );
    expect(types.map((type) => type && isAllowedFileType(type))).toEqual(
      picked.map(() => true),
    );
    // A type nothing accepts and no extension explains stays, and is refused.
    const icon = new File(["x"], "a.ico", { type: "image/x-icon" });
    expect(withDeclaredFileType(icon)).toBe(icon);
  });

  it("takes a program named .txt as text only, and refuses it under its own name", () => {
    const program = Buffer.from([0x4d, 0x5a, 0x90, 0, 3, 0, 0, 0, 0x1b, 0x41]);
    const type = "application/x-msdownload";
    const own = withDeclaredFileType(new File([program], "a.exe", { type }));
    expect(own && isAllowedFileType(own.type)).toBe(false);

    const renamed = withDeclaredFileType(new File([program], "a.txt", { type }));
    expect(renamed?.type).toMatch(/^text\/plain\b/);
    const { text } = decodeAttachmentText(program);
    // oxlint-disable-next-line no-control-regex -- control characters are the subject
    expect(text ?? "").not.toMatch(/[\u0000-\u0008\u000E-\u001F]/);
  });

  it("takes plain text under endings browsers call something else or nothing (T-302)", () => {
    for (const [name, type] of [
      ["blink.ino", ""],
      ["rows.tsv", "text/tab-separated-values"],
      ["notes.ipynb", ""],
      ["log.jsonl", ""],
      ["run.bat", "application/x-msdownload"],
    ]) {
      expect(withDeclaredFileType(new File(["x"], name, { type }))?.type).toMatch(
        /^text\/plain\b/,
      );
    }
  });

  it("only names types the server accepts", () => {
    for (const ext of [
      "jpg",
      "png",
      "md",
      "csv",
      "c",
      "cs",
      "ts",
      "py",
      "go",
      "rs",
      "json",
      "yaml",
      "sql",
      "txt",
      "pdf",
      "docx",
      "xlsx",
      "m4a",
      "mov",
    ]) {
      const type = mimeTypeFromFileName(`f.${ext}`);
      expect(type && isAllowedFileType(type)).toBe(true);
    }
  });

  it("maps typeless source code attachments like .cs to text/plain", () => {
    const csFile = withDeclaredFileType(
      new File(["namespace Demo {}"], "Program.cs"),
    );
    expect(csFile).toBeDefined();
    expect(csFile?.type.split(";", 1)[0]).toBe("text/plain");
    expect(csFile && isAllowedFileType(csFile.type)).toBe(true);
    expect(csFile?.name).toBe("Program.cs");
  });
});

describe("withHandledFileType", () => {
  // 50 ms of a tone, once alone and once under a black 16 x 16 picture.
  const SOUND_ONLY =
    "GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQRChYECGFOAZwEAAAAAAAI7EU2bdLpNu4tTq4QVSalmU6yBoU27i1OrhBZUrmtTrIHWTbuMU6uEElTDZ1OsggFMTbuMU6uEHFO7a1OsggIl7AEAAAAAAABZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVSalmsCrXsYMPQkBNgIxMYXZmNjMuMS4xMDJXQYxMYXZmNjMuMS4xMDJEiYhATQAAAAAAABZUrmvxrgEAAAAAAABo14EBc8WIcan5MoefvTOcgQAitZyDdW5kiIEAhoZBX09QVVNWqoNjLqBWu4QExLQAg4ECI+ODhAExLQDhkZ+BAbWIQOdwAAAAAABiZIEQVe6BAGOik09wdXNIZWFkAQE4AYC7AAAAAAASVMNn+3Nzn2PAgGfImUWjh0VOQ09ERVJEh4xMYXZmNjMuMS4xMDJzc9ZjwItjxYhxqfkyh5+9M2fIoUWjh0VOQ09ERVJEh5RMYXZjNjMuMS4xMDIgbGlib3B1c2fIoUWjiERVUkFUSU9ORIeTMDA6MDA6MDAuMDU4MDAwMDAwAB9DtnXU54EAo5GBAACACINtgtAc/epJ/gE/wKOagQAVgAinGqWr+vJF027nO3V6xRDuzC/QvOCgoKGVgQApAAihh8CYLVSLsrX7dVAQOHiAm4ERdaKDNWfgHFO7a5G7j7OBALeK94EB8YIBzPCBAw==";
  const PICTURE_AND_SOUND =
    "GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQRChYECGFOAZwEAAAAAAAMREU2bdLpNu4tTq4QVSalmU6yBoU27i1OrhBZUrmtTrIHWTbuMU6uEElTDZ1OsggGkTbuMU6uEHFO7a1OsggL77AEAAAAAAABZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVSalmsCrXsYMPQkBNgIxMYXZmNjMuMS4xMDJXQYxMYXZmNjMuMS4xMDJEiYhATQAAAAAAABZUrmtAyK4BAAAAAAAATteBAXPFiH4LnddGIvVcnIEAIrWcg3VuZIiBAIaFVl9WUDiDgQEj44OEAmJaAOCQsIEQuoEQmoECVbCEVbmBAVXugQDsAQAAAAAAAAIAAK4BAAAAAAAAaNeBAnPFiLGNsAtxHZ+lnIEAIrWcg3VuZIiBAIaGQV9PUFVTVqqDYy6gVruEBMS0AIOBAiPjg4QBMS0A4ZGfgQG1iEDncAAAAAAAYmSBEFXugQBjopNPcHVzSGVhZAEBOAGAuwAAAAAAElTDZ0DTc3OfY8CAZ8iZRaOHRU5DT0RFUkSHjExhdmY2My4xLjEwMnNz1WPAi2PFiH4LnddGIvVcZ8igRaOHRU5DT0RFUkSHk0xhdmM2My4xLjEwMiBsaWJ2cHhnyKFFo4hEVVJBVElPTkSHkzAwOjAwOjAwLjA0MDAwMDAwMABzc9ZjwItjxYixjbALcR2fpWfIoUWjh0VOQ09ERVJEh5RMYXZjNjMuMS4xMDIgbGlib3B1c2fIoUWjiERVUkFUSU9ORIeTMDA6MDA6MDAuMDU4MDAwMDAwAB9DtnX554EAo5GCAACACINtgtAc/epJ/gE/wKOjgQAAgBACAJ0BKhAAEAAARwiFhYiFhIgCAgAMDWAA/v+rUICjmoIAFYAIpxqlq/ryRdNu5zt1esUQ7swv0LzgoKChlYIAKQAIoYfAmC1Ui7K1+3VQEDh4gJuBEXWigzVn4BxTu2uRu4+zgQC3iveBAfGCAn3wgRY=";
  const webm = (base64: string, type: string): File =>
    new File([Buffer.from(base64, "base64")], "note.webm", { type });

  it("handles a .webm that holds only sound as sound, whatever the browser calls it", async () => {
    const sound = await withHandledFileType(webm(SOUND_ONLY, "video/webm"));
    expect(sound.type).toBe("audio/webm");
    expect(sound.name).toBe("note.webm");
    expect(Buffer.from(await sound.arrayBuffer()).toString("base64")).toBe(
      SOUND_ONLY,
    );
    expect((await withHandledFileType(webm(SOUND_ONLY, ""))).type).toBe(
      "audio/webm",
    );
  });

  it("leaves a .webm with a picture and a broken one a video", async () => {
    const clip = webm(PICTURE_AND_SOUND, "video/webm");
    expect(await withHandledFileType(clip)).toBe(clip);
    const broken = webm("GkXfow==", "video/webm");
    expect(await withHandledFileType(broken)).toBe(broken);
  });
});

describe("a file that says it is a picture", () => {
  const bytes = (
    ...parts: (string | number[])[]
  ): Uint8Array<ArrayBuffer> =>
    new Uint8Array(
      parts.flatMap((part) =>
        typeof part === "string"
          ? Array.from(part, (letter) => letter.charCodeAt(0))
          : part,
      ),
    );
  const PNG = bytes([0x89], "PNG\r\n", [0x1a, 0x0a, 0, 0, 0, 13]);
  const JPEG = bytes([0xff, 0xd8, 0xff, 0xe0, 0, 16], "JFIF");
  const typeOf = async (start: Uint8Array<ArrayBuffer>, type: string): Promise<string> =>
    (await withHandledFileType(new File([start], "photo.jpg", { type }))).type;

  it.each([
    ["a JPEG", JPEG, "image/jpeg"],
    ["a PNG named .jpg", PNG, "image/png"],
    ["a WebP named .jpg", bytes("RIFF", [1, 0, 0, 0], "WEBP"), "image/webp"],
    ["an iPhone photo", bytes([0, 0, 0, 24], "ftypheic"), "image/jpeg"],
    ["an AVIF", bytes([0, 0, 0, 24], "ftypavif"), "image/jpeg"],
    ["a BMP", bytes("BM", [9, 9, 0, 0, 0, 0, 0, 0, 54]), "image/jpeg"],
    ["a TIFF", bytes("II*", [0, 8, 0, 0, 0]), "image/jpeg"],
    ["a video", bytes([0, 0, 0, 24], "ftypisom0000"), "video/mp4"],
    ["a PDF", bytes("%PDF-1.7 rest"), "application/pdf"],
    ["a saved web page", bytes("<!doctype html><p>gone"), "text/plain"],
    ["a program", bytes("MZ", [0x90, 0, 3, 0, 0, 0]), UNKNOWN_FILE_TYPE],
    ["an old Office file", bytes([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]), UNKNOWN_FILE_TYPE],
    ["a ZIP", bytes("PK", [3, 4, 20, 0, 0, 0]), UNKNOWN_FILE_TYPE],
    ["an empty file", bytes(""), "image/jpeg"],
  ])("handles %s by its bytes", async (...[, start, expected]) => {
    const type = await typeOf(start, "image/jpeg");
    expect(type.split(";", 1)[0]).toBe(expected);
    expect(isAllowedFileType(type)).toBe(true);
    // Every way in asks again: the answer has to stay.
    expect(await typeOf(start, type)).toBe(type);
  });

  it("leaves other declared types and SVG alone", async () => {
    expect(await typeOf(bytes("<svg/>"), "image/svg+xml")).toBe(
      "image/svg+xml",
    );
    expect(await typeOf(PNG, "application/pdf")).toBe("application/pdf");
    expect(await typeOf(JPEG, "image/jpg")).toBe("image/jpg");
  });

  it("still refuses a file no browser has a type for", () => {
    const file = new File([PNG], "a.exe", { type: "application/octet-stream" });
    expect(withDeclaredFileType(file)).toBeUndefined();
    expect(isAllowedFileType("application/octet-stream")).toBe(false);
  });
});

it("only a refusal of archives recommends the self-hosted version", () => {
  expect(refusedFileKey(["project.zip", "src.tar.GZ"])).toBe(
    "route.errors.archiveNotAllowed",
  );
  expect(refusedFileKey(["project.zip", "tool.exe"])).toBe(
    "route.errors.fileTypeNotAllowed",
  );
});
