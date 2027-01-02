/**
 * The file around the pages: a PDF/A-3B with embedded fonts, its colour
 * profile, metadata and, for an e-invoice, the XML (ZUGFeRD / Factur-X).
 */

import "server-only";

import { createHash } from "node:crypto";
import { deflateSync } from "node:zlib";

import { type PdfFonts, readPdfAsset } from "./fonts";

export const PAGE_WIDTH = 595.28;
export const PAGE_HEIGHT = 841.89;

export interface PdfPage {
  ops: string[];
  links: { rect: [number, number, number, number]; uri: string }[];
}

export interface PdfImage {
  jpeg: Uint8Array;
  width: number;
  height: number;
}

interface PdfAInput {
  pages: PdfPage[];
  fonts: PdfFonts;
  /** Drawn by the pages as /Logo. */
  logo: PdfImage | null;
  title: string;
  /** YYYY-MM-DD, the date of the attached file. */
  date: string;
  zugferdXml: string | null;
}

const encoder = new TextEncoder();

function xmlText(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

const FACTUR_X_NS = "urn:factur-x:pdfa:CrossIndustryDocument:invoice:1p0#";

/** PDF/A allows own metadata only with a description of its fields. */
function facturXMetadata(): string {
  const properties = [
    ["DocumentFileName", "The name of the embedded XML document"],
    ["DocumentType", "The type of the hybrid document"],
    ["Version", "The version of the standard of the XML document"],
    ["ConformanceLevel", "The conformance level of the XML document"],
  ]
    .map(
      ([name, description]) =>
        `<rdf:li rdf:parseType="Resource"><pdfaProperty:name>${name}</pdfaProperty:name><pdfaProperty:valueType>Text</pdfaProperty:valueType><pdfaProperty:category>external</pdfaProperty:category><pdfaProperty:description>${description}</pdfaProperty:description></rdf:li>`,
    )
    .join("");
  return `
    <rdf:Description rdf:about="" xmlns:fx="${FACTUR_X_NS}">
      <fx:DocumentType>INVOICE</fx:DocumentType>
      <fx:DocumentFileName>factur-x.xml</fx:DocumentFileName>
      <fx:Version>1.0</fx:Version>
      <fx:ConformanceLevel>EN 16931</fx:ConformanceLevel>
    </rdf:Description>
    <rdf:Description rdf:about="" xmlns:pdfaExtension="http://www.aiim.org/pdfa/ns/extension/" xmlns:pdfaSchema="http://www.aiim.org/pdfa/ns/schema#" xmlns:pdfaProperty="http://www.aiim.org/pdfa/ns/property#">
      <pdfaExtension:schemas><rdf:Bag><rdf:li rdf:parseType="Resource">
        <pdfaSchema:schema>Factur-X PDFA Extension Schema</pdfaSchema:schema>
        <pdfaSchema:namespaceURI>${FACTUR_X_NS}</pdfaSchema:namespaceURI>
        <pdfaSchema:prefix>fx</pdfaSchema:prefix>
        <pdfaSchema:property><rdf:Seq>${properties}</rdf:Seq></pdfaSchema:property>
      </rdf:li></rdf:Bag></pdfaExtension:schemas>
    </rdf:Description>`;
}

function xmpMetadata(title: string, hasZugferd: boolean): string {
  return `<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
  <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
    <rdf:Description rdf:about="" xmlns:pdfaid="http://www.aiim.org/pdfa/ns/id/">
      <pdfaid:part>3</pdfaid:part>
      <pdfaid:conformance>B</pdfaid:conformance>
    </rdf:Description>
    <rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/">
      <dc:title><rdf:Alt><rdf:li xml:lang="x-default">${xmlText(title)}</rdf:li></rdf:Alt></dc:title>
    </rdf:Description>${hasZugferd ? facturXMetadata() : ""}
  </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>`;
}

function concatBytes(parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((sum, p) => sum + p.length, 0));
  let position = 0;
  for (const part of parts) {
    out.set(part, position);
    position += part.length;
  }
  return out;
}

export function writePdfA(input: PdfAInput): Uint8Array {
  const objects: Uint8Array[] = [];
  const addDict = (body: string): number => {
    objects.push(encoder.encode(body));
    return objects.length;
  };
  /** A stream as it is, for data already packed or to be read as text. */
  const addRaw = (dict: string, data: Uint8Array): number => {
    objects.push(
      concatBytes([
        encoder.encode(`<< ${dict} /Length ${data.length} >>\nstream\n`),
        data,
        encoder.encode("\nendstream"),
      ]),
    );
    return objects.length;
  };
  const addPacked = (dict: string, data: Uint8Array): number =>
    addRaw(`${dict} /Filter /FlateDecode`, deflateSync(data));

  const catalogId = addDict("");
  const pagesId = addDict("");

  const logoId = input.logo
    ? addRaw(
        `/Type /XObject /Subtype /Image /Width ${input.logo.width} /Height ${input.logo.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`,
        input.logo.jpeg,
      )
    : null;

  // The metadata stays readable, as PDF/A asks.
  const metadataId = addRaw(
    "/Type /Metadata /Subtype /XML",
    encoder.encode(xmpMetadata(input.title, Boolean(input.zugferdXml))),
  );
  const iccId = addPacked("/N 3", readPdfAsset("sRGB-v2-micro.icc"));
  const intentId = addDict(
    `<< /Type /OutputIntent /S /GTS_PDFA1 /OutputConditionIdentifier (sRGB IEC61966-2.1) /Info (sRGB IEC61966-2.1) /DestOutputProfile ${iccId} 0 R >>`,
  );

  let attachment = "";
  if (input.zugferdXml) {
    const xml = encoder.encode(input.zugferdXml);
    const day = input.date.replaceAll(/\D/gu, "").slice(0, 8);
    const fileId = addPacked(
      `/Type /EmbeddedFile /Subtype /text#2Fxml /Params << /Size ${xml.length} /ModDate (D:${day}000000Z) >>`,
      xml,
    );
    const specId = addDict(
      `<< /Type /Filespec /F (factur-x.xml) /UF (factur-x.xml) /Desc (Factur-X / ZUGFeRD EN 16931 XML Invoice) /AFRelationship /Alternative /EF << /F ${fileId} 0 R /UF ${fileId} 0 R >> >>`,
    );
    attachment = ` /Names << /EmbeddedFiles << /Names [(factur-x.xml) ${specId} 0 R] >> >> /AF [${specId} 0 R]`;
  }

  const contentIds = input.pages.map((page) =>
    addPacked("", encoder.encode(page.ops.filter(Boolean).join("\n"))),
  );
  // After the pages: only now every glyph they use is known.
  const fontEntries = input.fonts.embed(addDict, addPacked);
  const resources = `<< /Font << ${fontEntries} >>${logoId ? ` /XObject << /Logo ${logoId} 0 R >>` : ""} >>`;

  const pageIds = input.pages.map((page, index) => {
    const annots = page.links.map((link) => {
      const uri = encodeURI(decodeURI(link.uri)).replaceAll(/[()\\]/gu, "\\$&");
      return addDict(
        `<< /Type /Annot /Subtype /Link /F 4 /Rect [${link.rect.map((v) => v.toFixed(2)).join(" ")}] /Border [0 0 0] /A << /S /URI /URI (${uri}) >> >>`,
      );
    });
    return addDict(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources ${resources} /Contents ${contentIds[index]} 0 R${annots.length > 0 ? ` /Annots [${annots.map((id) => `${id} 0 R`).join(" ")}]` : ""} >>`,
    );
  });

  objects[catalogId - 1] = encoder.encode(
    `<< /Type /Catalog /Pages ${pagesId} 0 R /Metadata ${metadataId} 0 R /OutputIntents [${intentId} 0 R]${attachment} >>`,
  );
  objects[pagesId - 1] = encoder.encode(
    `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`,
  );

  // Four bytes above 127 tell readers the file is binary.
  const chunks: Uint8Array[] = [
    concatBytes([
      encoder.encode("%PDF-1.7\n%"),
      new Uint8Array([0xe2, 0xe3, 0xcf, 0xd3, 0x0a]),
    ]),
  ];
  let offset = chunks[0].length;
  const offsets: number[] = [];
  for (const [index, body] of objects.entries()) {
    const object = concatBytes([
      encoder.encode(`${index + 1} 0 obj\n`),
      body,
      encoder.encode("\nendobj\n"),
    ]);
    offsets.push(offset);
    chunks.push(object);
    offset += object.length;
  }
  const hash = createHash("sha256");
  for (const chunk of chunks) {
    hash.update(chunk);
  }
  const fileId = hash.digest("hex").slice(0, 32);
  chunks.push(
    encoder.encode(
      [
        "xref",
        `0 ${objects.length + 1}`,
        "0000000000 65535 f ",
        ...offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n `),
        "trailer",
        `<< /Size ${objects.length + 1} /Root ${catalogId} 0 R /ID [<${fileId}> <${fileId}>] >>`,
        "startxref",
        String(offset),
        "%%EOF\n",
      ].join("\n"),
    ),
  );
  return concatBytes(chunks);
}
