import { describe, expect, it } from "bun:test";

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
