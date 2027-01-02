/**
 * The document package for DATEV's "Belege online": the files and one
 * document.xml that gives each an id. A booking points to its document with
 * the same id. Structure: DATEV XML interface online, document v6.0.
 */

import { archiveZip } from "@/finance/document-archive/zip";

/** File types the interface takes. */
const ACCEPTED = new Set(
  "pdf xml tif tiff bmp csv doc docx gif jpeg jpg ods odt png rtf txt xls xlsx".split(
    " ",
  ),
);

export interface PackageFile {
  /** Also the id in the booking's document link. Files with one id belong together. */
  id: string;
  filename: string;
  bytes: Uint8Array;
}

export const isPackageFile = (filename: string): boolean =>
  ACCEPTED.has(filename.split(".").at(-1)?.toLowerCase() ?? "");

const escapeXml = (value: string): string =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const clean = (value: string): string =>
  value
    .normalize("NFD")
    .replaceAll(/\p{M}/gu, "")
    .replaceAll(/[^A-Za-z0-9-]+/gu, "-")
    .replaceAll(/^-+|-+$/gu, "");

/** ASCII only and unique in the package: "0001-RE-2027-1.pdf". */
function packageNames(files: readonly PackageFile[]): string[] {
  return files.map(({ filename }, index) => {
    const dot = filename.lastIndexOf(".");
    const name = clean(dot > 0 ? filename.slice(0, dot) : filename);
    const extension = dot > 0 ? clean(filename.slice(dot + 1)) : "";
    const number = String(index + 1).padStart(4, "0");
    return `${[number, name.slice(0, 80)].filter(Boolean).join("-")}.${extension || "pdf"}`;
  });
}

/** `createdAt` is written without a time zone, as the schema's samples do. */
export function documentXml(
  files: readonly { id: string; name: string }[],
  createdAt: Date,
): string {
  const names = new Map<string, string[]>();
  for (const { id, name } of files) {
    names.set(id, [...(names.get(id) ?? []), name]);
  }
  const documents = [...names].map(
    ([id, own]) =>
      `    <document guid="${escapeXml(id)}">\n${own
        .map(
          (name) =>
            `      <extension xsi:type="File" name="${escapeXml(name)}"/>\n`,
        )
        .join("")}    </document>\n`,
  );
  return `<?xml version="1.0" encoding="utf-8"?>
<archive xmlns="http://xml.datev.de/bedi/tps/document/v06.0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://xml.datev.de/bedi/tps/document/v06.0 Document_v060.xsd" version="6.0" generatingSystem="next-vibe">
  <header>
    <date>${createdAt.toISOString().slice(0, 19)}</date>
  </header>
  <content>
${documents.join("")}  </content>
</archive>
`;
}

export function documentPackage(
  originals: readonly PackageFile[],
  createdAt: Date,
): Uint8Array<ArrayBuffer> {
  const names = packageNames(originals);
  const files = originals.map(({ id, bytes }, index) => ({
    id,
    bytes,
    name: names[index] ?? id,
  }));
  return archiveZip([
    {
      path: "document.xml",
      bytes: new TextEncoder().encode(documentXml(files, createdAt)),
    },
    ...files.map(({ name, bytes }) => ({ path: name, bytes })),
  ]);
}
