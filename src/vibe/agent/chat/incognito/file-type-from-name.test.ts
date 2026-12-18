import { describe, expect, it } from "bun:test";

import { isAllowedFileType } from "./file-utils";
import {
  mimeTypeFromFileName,
  withDeclaredFileType,
} from "./file-type-from-name";

describe("withDeclaredFileType", () => {
  it("names typeless files from an allowlisted extension", () => {
    const typed = withDeclaredFileType(new File(["# hi"], "notes.MD"));
    expect(typed?.type).toBe("text/markdown");
    expect(typed?.name).toBe("notes.MD");
    expect(typed?.size).toBe(4);
  });

  it("keeps declared types and drops files nothing identifies", () => {
    const declared = new File(["x"], "a.bin", { type: "image/png" });
    expect(withDeclaredFileType(declared)).toBe(declared);
    expect(withDeclaredFileType(new File(["x"], "a.bin"))).toBeUndefined();
    expect(withDeclaredFileType(new File(["x"], "README"))).toBeUndefined();
  });

  it("only names types the server accepts", () => {
    for (const ext of ["jpg", "png", "md", "csv", "c", "txt", "pdf", "docx", "xlsx", "m4a", "mov"]) {
      const type = mimeTypeFromFileName(`f.${ext}`);
      expect(type && isAllowedFileType(type)).toBe(true);
    }
  });
});
