import { describe, expect, it } from "bun:test";
import { strToU8, zipSync } from "fflate";

import { readWordText } from "./word-text";

const NAMESPACES =
  'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const OFFICE =
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships";

const paragraph = (text: string): string =>
  `<w:p><w:r><w:t>${text}</w:t></w:r></w:p>`;
const body = (content: string): string =>
  `<?xml version="1.0"?><w:document ${NAMESPACES}><w:body>${content}</w:body></w:document>`;
const relationships = (...entries: [string, string, string][]): string =>
  `<Relationships>${entries
    .map(
      ([id, type, target]) =>
        `<Relationship Id="${id}" Type="${OFFICE}/${type}" Target="${target}"/>`,
    )
    .join("")}</Relationships>`;
const wordFile = (parts: Record<string, string>): Uint8Array =>
  zipSync(
    Object.fromEntries(
      Object.entries(parts).map(([name, xml]) => [name, strToU8(xml)]),
    ),
  );
const read = (content: string, parts: Record<string, string> = {}): string =>
  readWordText(wordFile({ "word/document.xml": body(content), ...parts }));

describe("readWordText", () => {
  it("keeps line breaks, tabs, entities and table cells apart", () => {
    expect(
      read(
        `<w:p><w:pPr><w:tabs><w:tab w:val="left"/></w:tabs></w:pPr><w:r><w:t>one</w:t><w:br/><w:t>two &amp; 3</w:t><w:tab/><w:t>four</w:t></w:r></w:p><w:tbl><w:tr><w:tc>${paragraph("a")}</w:tc><w:tc>${paragraph("b")}</w:tc></w:tr></w:tbl>`,
      ),
    ).toBe("one\ntwo & 3\tfour\n\na\tb");
  });

  it("shows corrections: inserted and moved text once, deleted text marked", () => {
    expect(
      read(
        `<w:p><w:del><w:r><w:delText>old</w:delText></w:r></w:del><w:ins><w:r><w:t>new</w:t></w:r></w:ins></w:p><w:p><w:moveFrom><w:r><w:t>moved</w:t></w:r></w:moveFrom></w:p><w:p><w:moveTo><w:r><w:t>moved</w:t></w:r></w:moveTo></w:p>`,
      ).replace(/\n+/g, "|"),
    ).toBe("[deleted: old]new|moved");
  });

  it("reads a paragraph whose end mark is deleted", () => {
    expect(
      read(
        `<w:p><w:pPr><w:rPr><w:del w:id="1"/></w:rPr></w:pPr><w:r><w:t>kept</w:t></w:r></w:p>`,
      ),
    ).toBe("kept");
  });

  it("reads a text box once, with and without a copy for old versions", () => {
    const box = `<w:drawing><w:txbxContent>${paragraph("box")}</w:txbxContent></w:drawing>`;
    const choice = `<mc:Choice Requires="wps">${box}</mc:Choice>`;
    const fallback = `<mc:Fallback>${box}</mc:Fallback>`;
    for (const copies of [choice, fallback, choice + fallback]) {
      expect(
        read(
          `<w:p><w:r><mc:AlternateContent>${copies}</mc:AlternateContent></w:r></w:p>`,
        ),
      ).toBe("box");
    }
  });

  it("puts comments and notes where they belong, and keeps loose comments", () => {
    expect(
      read(
        `<w:p><w:r><w:t>Claim</w:t><w:commentReference w:id="1"/><w:footnoteReference w:id="2"/></w:r></w:p>`,
        {
          "word/comments.xml": `<w:comments><w:comment w:id="1" w:author="A &amp; B">${paragraph("check")}</w:comment><w:comment w:id="9">${paragraph("loose")}</w:comment></w:comments>`,
          "word/footnotes.xml": `<w:footnotes><w:footnote w:id="2">${paragraph("source")}</w:footnote></w:footnotes>`,
        },
      ).replace(/\n+/g, "|"),
    ).toBe("Claim[comment by A & B: check][note: source]|[comment: loose]");
  });

  it("reads embedded pages: web page, web archive and Word file", () => {
    const inner = Buffer.from(
      wordFile({ "word/document.xml": body(paragraph("inner")) }),
    );
    const archive =
      'MIME-Version: 1.0\nContent-Type: multipart/related; boundary="b"\n\n--b\nContent-Type: text/html; charset="utf-8"\nContent-Transfer-Encoding: quoted-printable\n\n<p class=3D"x">修=C3=A9=\n!</p>\n--b--';
    const parts = zipSync({
      "word/document.xml": strToU8(
        body(
          '<w:altChunk r:id="a"/><w:altChunk r:id="b"/><w:altChunk r:id="c"/>',
        ),
      ),
      "word/_rels/document.xml.rels": strToU8(
        relationships(
          ["a", "aFChunk", "a.html"],
          ["b", "aFChunk", "/word/b.mht"],
          ["c", "aFChunk", "c.docx"],
        ),
      ),
      "word/a.html": strToU8(
        "<html><head><title>no</title></head><body><p>web&nbsp;page</p></body></html>",
      ),
      "word/b.mht": strToU8(archive),
      "word/c.docx": new Uint8Array(inner),
    });
    expect(readWordText(parts)).toBe("web page\n\n修é!\n\ninner");
  });

  it("finds a main part with another name, prefix or path separator", () => {
    expect(
      readWordText(
        wordFile({
          "_rels/.rels": relationships([
            "a",
            "officeDocument",
            "/word/document2.xml",
          ]),
          "word/document2.xml": body(paragraph("renamed")),
        }),
      ),
    ).toBe("renamed");
    expect(
      readWordText(
        wordFile({
          "word\\document.xml": body(paragraph("x")).replaceAll("w:", "ns0:"),
        }),
      ),
    ).toBe("x");
  });

  it("uses header text only when the pages hold nothing else", () => {
    const parts = {
      "word/_rels/document.xml.rels": relationships([
        "h",
        "header",
        "header1.xml",
      ]),
      "word/header1.xml": `<w:hdr>${paragraph("letterhead")}</w:hdr>`,
    };
    expect(read("<w:p/>", parts)).toBe("letterhead");
    expect(read(paragraph("page"), parts)).toBe("page");
  });

  it("gives no text for a file of pictures and refuses a foreign archive", () => {
    expect(read("<w:p><w:r><w:drawing/></w:r></w:p>")).toBe("");
    expect(() => readWordText(wordFile({ "notes.txt": "x" }))).toThrow();
  });
});
