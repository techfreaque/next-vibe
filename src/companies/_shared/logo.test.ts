import { expect, test } from "bun:test";
import sharp from "sharp";

import { generateDocumentPdf } from "@/finance/pdf/document-pdf";
import { readTestPdf } from "@/finance/pdf/read-test-pdf";

import { readCompanyLogo, toCompanyLogo } from "./logo";

test("a transparent PNG becomes a small JPEG that the invoice PDF prints", async () => {
  const png = await sharp({
    create: { width: 1200, height: 400, channels: 4, background: "#00000000" },
  })
    .composite([
      {
        input: Buffer.from(
          '<svg width="1000" height="300"><rect width="1000" height="300" fill="#135"/></svg>',
        ),
      },
    ])
    .png()
    .toBuffer();
  const logo = await readCompanyLogo(
    await toCompanyLogo(png.toString("base64")),
  );
  expect(logo?.width).toBeLessThanOrEqual(900);
  expect(logo?.height).toBeLessThanOrEqual(360);

  const pdf = Buffer.from(
    generateDocumentPdf({
      kind: "invoice",
      locale: "de-DE",
      documentNumber: "R-1",
      issueDate: "2027-01-01",
      currency: "EUR",
      seller: { name: "Muster GmbH", country: "DE" },
      logo,
      buyer: { name: "Kunde" },
      lines: [],
      subtotal: 0,
      taxAmount: 0,
      total: 0,
    }),
  );
  expect(readTestPdf(pdf).content).toContain("/Logo Do");
  expect(pdf.includes("/Filter /DCTDecode")).toBe(true);
  expect(pdf.includes(Buffer.from(logo?.jpeg ?? []))).toBe(true);
});

test("a file that is no picture is refused", async () => {
  expect(
    await toCompanyLogo(Buffer.from("not a picture").toString("base64")),
  ).toBeNull();
  expect(await readCompanyLogo("https://example.com/logo.png")).toBeNull();
});
