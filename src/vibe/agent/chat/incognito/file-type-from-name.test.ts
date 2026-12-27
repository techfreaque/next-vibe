import { describe, expect, it } from "bun:test";

import { decodeAttachmentText } from "../../ai-stream/repository/context/attachment-text";
import { isAllowedFileType } from "./file-utils";
import {
  fileExtensionFromName,
  mimeTypeFromFileName,
  withDeclaredFileType,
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
    expect(text).not.toMatch(/[\u0000-\u0008\u000E-\u001F]/);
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
