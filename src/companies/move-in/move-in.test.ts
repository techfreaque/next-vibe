/**
 * Moving in: preview, save, rows with mistakes, doubles and taking it back,
 * with the column names of the sevdesk and Lexware Office templates.
 *
 * Real database. Disposable company; cleanup registered before writes.
 */

import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { contactPartners } from "@/contacts/db";
import { catalogProducts } from "@/products/db";

import { MoveInKind } from "./enum";
import type { MoveInReport } from "./fields";
import { MoveInRepository } from "./repository";

const TIMEOUT = 60_000;
const logger = createEndpointLogger(false, defaultLocale);
const run = crypto.randomUUID().slice(0, 8);

describe("Moving in from another program", () => {
  let admin: JwtPrivatePayloadType;
  const companyId = crypto.randomUUID();

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    await db.insert(companies).values({
      id: companyId,
      name: `Move In Test ${run}`,
      type: CompanyType.B2B,
      ownerUserId: admin.id,
      currency: "EUR",
      country: "DE",
    });
    await db.insert(companyMembers).values({
      companyId,
      userId: admin.id,
      role: CompanyMemberRole.OWNER,
      invitedByUserId: admin.id,
      isActive: true,
    });
  }, TIMEOUT);

  afterAll(async () => {
    await db
      .delete(contactPartners)
      .where(eq(contactPartners.companyId, companyId));
    await db
      .delete(catalogProducts)
      .where(eq(catalogProducts.companyId, companyId));
    await db.delete(companies).where(eq(companies.id, companyId));
  }, TIMEOUT);

  const load = async (
    kind: (typeof MoveInKind)[keyof typeof MoveInKind],
    text: string,
    apply: boolean,
  ): Promise<MoveInReport> => {
    const result = await MoveInRepository.run(
      admin.id,
      {
        companyId,
        kind,
        file: Buffer.from(text, "utf8").toString("base64"),
        fileName: "test.csv",
        apply,
      },
      logger,
      defaultLocale,
    );
    expect(result.success).toBe(true);
    if (!result.success) {
      expect.unreachable(result.message);
    }
    return result.data.report;
  };

  const partners = (): Promise<(typeof contactPartners.$inferSelect)[]> =>
    db
      .select()
      .from(contactPartners)
      .where(eq(contactPartners.companyId, companyId));

  it(
    "shows a sevdesk contact file first, then saves and takes it back",
    async () => {
      const csv = [
        "Kunden-Nr.;Anrede;Nachname;Vorname;Organisation;Kategorie;Strasse;PLZ;Ort;Land;E-Mail;Leitweg-ID / Leitwegsnummer",
        `1001;;;;Muster ${run} GmbH;Kunde;Hauptstr. 1;53111;Bonn;Deutschland;info@example.com;`,
        `1002;Frau;Beispiel;Erika;;Kunde;Weg 2;50667;Köln;DE;;`,
        `1003;;;;Falsch ${run} AG;Kunde;;;;Nirgendwo;;`,
        `1004;;;;Lieferant ${run} KG;Lieferant;;;;AT;;`,
      ].join("\n");

      const preview = await load(MoveInKind.CUSTOMERS, csv, false);
      expect(preview.source).toBe("sevdesk");
      expect(preview.rows.map((row) => row.status)).toEqual([
        "ready",
        "ready",
        "error",
        "ready",
      ]);
      expect(preview.rows[2]?.message).toContain("Nirgendwo");
      expect(await partners()).toHaveLength(0);

      const saved = await load(MoveInKind.CUSTOMERS, csv, true);
      expect(saved.created).toBe(3);
      const rows = await partners();
      expect(rows).toHaveLength(3);
      expect(rows.find((row) => row.code === "1004")?.isVendor).toBe(true);
      expect(rows.find((row) => row.code === "1001")?.country).toBe("DE");

      const again = await load(MoveInKind.CUSTOMERS, csv, true);
      expect(again.created).toBe(0);
      expect(again.exists).toBe(3);

      const list = await MoveInRepository.list(
        admin.id,
        companyId,
        logger,
        defaultLocale,
      );
      expect(list.success && list.data.batches).toHaveLength(1);
      const batchId = list.success ? (list.data.batches[0]?.id ?? "") : "";
      const undone = await MoveInRepository.undo(
        admin.id,
        batchId,
        logger,
        defaultLocale,
      );
      expect(undone.success && undone.data).toEqual({ removed: 3, kept: 0 });
      expect(await partners()).toHaveLength(0);
    },
    TIMEOUT,
  );

  it(
    "reads the Lexware Office supplier columns",
    async () => {
      const csv = [
        "Kundennummer;Lieferantennummer;Firmenname;Straße (Rechnungsadresse);PLZ (Rechnungsadresse);Ort (Rechnungsadresse);Land (Rechnungsadresse);IBAN",
        `;70001;Großhandel ${run};Ring 3;20095;Hamburg;Deutschland;DE89370400440532013000`,
      ].join("\n");
      const saved = await load(MoveInKind.SUPPLIERS, csv, true);
      expect(saved.source).toBe("lexoffice");
      expect(saved.created).toBe(1);
      const [row] = await partners();
      expect(row?.isVendor).toBe(true);
      expect(row?.city).toBe("Hamburg");
    },
    TIMEOUT,
  );

  it(
    "takes over products and names the wrong price",
    async () => {
      const csv = [
        "Art.-Nr.;Name;Einheit;Bestand;Steuersatz;Verkaufspreis",
        "A-1;Kabel NYM 3x1,5;m;120;19;1,25",
        "A-2;Montagestunde;Std;;19;65,00",
        "A-3;Kaputt;Stk;;19;viel",
      ].join("\n");
      const saved = await load(MoveInKind.PRODUCTS, csv, true);
      expect(saved.rows.map((row) => row.status)).toEqual([
        "created",
        "created",
        "error",
      ]);
      expect(saved.ignored).toContain("Bestand");
      const products = await db
        .select()
        .from(catalogProducts)
        .where(eq(catalogProducts.companyId, companyId));
      expect(products).toHaveLength(2);
    },
    TIMEOUT,
  );
});
