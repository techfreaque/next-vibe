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
