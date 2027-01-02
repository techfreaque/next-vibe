import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";

import download from "@/documents/attachment/[attachmentId]/download/definition";
import list, {
  type AttachmentListResponseOutput,
} from "@/documents/attachment/list/definition";
import { AttachmentRecordType } from "@/documents/enum";

import {
  type Paper,
  PAPER_TYPE,
  paperPicture,
} from "../../samples/paper-picture";
import { samplePlace } from "../../samples/place";
import { type Position, priced } from "../../samples/pricing";
import type { SampleCompany } from "../company";
import { found, sampleAnswer } from "./answer";
import { positionsOf } from "./sales";

type Attachment = AttachmentListResponseOutput["attachments"][number];

/** What was ordered or delivered, with the sums below it. */
function goodsOn(
  company: SampleCompany,
  positions: readonly Position[],
  money: (amount: number) => string,
): Pick<Paper, "lines" | "sums"> {
  const { t, locale } = company;
  const { lines, subtotal, taxAmount, total } = priced(company.shop, positions);
  const count = new Intl.NumberFormat(toIntlLocale(locale));
  return {
    lines: lines.map(({ quantity, description, net }) => ({
      text: `${count.format(quantity)} × ${description}`,
      amount: money(net),
    })),
    sums: [
      ...(taxAmount > 0
        ? [
            { text: t("paper.net"), amount: money(subtotal) },
            { text: t("paper.tax"), amount: money(taxAmount) },
          ]
        : []),
      { text: t("paper.total"), amount: money(total) },
    ],
  };
}

/** What stands on a file, out of the record it belongs to. */
function paperOf(company: SampleCompany, file: Attachment): Paper | undefined {
  const { t, locale, records, ledger } = company;
  const { salesOrders, contacts, expenses, settings } = records;
  const intl = toIntlLocale(locale);
  const money = (amount: number): string =>
    new Intl.NumberFormat(intl, {
      style: "currency",
      currency: samplePlace(locale).currency,
    }).format(amount);
  const date = (day: Date): string =>
    new Intl.DateTimeFormat(intl, {
      dateStyle: "long",
      timeZone: "UTC",
    }).format(day);
  const note = t("paper.picture");

  switch (file.recordType) {
    case AttachmentRecordType.SALES_ORDER: {
      const order = salesOrders.orders.find(({ id }) => id === file.recordId);
      return (
        order && {
          from: settings.name,
          to: order.partnerName,
          title: order.orderNumber,
          day: date(new Date(order.orderDate)),
          ...goodsOn(company, positionsOf(company, order), money),
          signature: {
            name:
              contacts.partners.find(
                ({ parentId }) => parentId === order.partnerId,
              )?.name ?? order.partnerName,
            label: file.note ?? "",
          },
          note,
        }
      );
    }
    case AttachmentRecordType.BILL: {
      const bill = ledger.bought.find(
        ({ number }) => number === file.recordLabel,
      );
      return (
        bill && {
          from: t(`names.${bill.supplier}`),
          to: settings.name,
          title: bill.number,
          day: date(new Date(bill.day)),
          ...goodsOn(company, bill.positions, money),
          note,
        }
      );
    }
    case AttachmentRecordType.EXPENSE_REPORT: {
      const report = expenses.reports.find(({ id }) => id === file.recordId);
      return (
        report && {
          from: file.note ?? "",
          title: report.title,
          day: date(new Date(report.firstExpenseDate ?? file.createdAt)),
          lines: [],
          sums: [{ text: t("paper.total"), amount: money(report.total) }],
          note,
        }
      );
    }
    default:
      return undefined;
  }
}

/** Each file is drawn once. What stands on it does not change. */
const drawn = new WeakMap<SampleCompany, Map<string, string | null>>();

function contentOf(company: SampleCompany, file: Attachment): string | null {
  const files = drawn.get(company) ?? new Map<string, string | null>();
  drawn.set(company, files);
  const known = files.get(file.id);
  if (known !== undefined) {
    return known;
  }
  const paper = paperOf(company, file);
  const content = paper ? paperPicture(paper) : null;
  files.set(file.id, content);
  return content;
}

function bytesOf(content: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(content), (char) => char.charCodeAt(0));
}

async function checkValue(bytes: Uint8Array<ArrayBuffer>): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export const documentAnswers = [
  sampleAnswer(list.GET, (company, { data }) => {
    const { documents } = company.records;
    const attachments = documents.attachments
      .filter(
        (row) =>
          found(data.search, row.filename, row.recordLabel, row.note) &&
          (!data.recordType || row.recordType === data.recordType) &&
          (!data.recordId || row.recordId === data.recordId),
      )
      .map((row) => {
        const content = contentOf(company, row);
        return content ? { ...row, length: bytesOf(content).length } : row;
      });
    return { ...documents, total: attachments.length, attachments };
  }),

  sampleAnswer(download.GET, async (company, { urlPathParams }) => {
    const { attachments } = company.records.documents;
    const file = attachments.find(
      ({ id }) => id === urlPathParams.attachmentId,
    );
    const content = file && contentOf(company, file);
    if (!file || !content) {
      return undefined;
    }
    const bytes = bytesOf(content);
    return {
      id: file.id,
      companyId: company.companyId,
      filename: file.filename,
      folder: file.folder,
      mimeType: PAPER_TYPE,
      length: bytes.length,
      sha256: await checkValue(bytes),
      recordType: file.recordType,
      recordId: file.recordId,
      recordLabel: file.recordLabel,
      note: file.note,
      tags: file.tags,
      isEvidence: file.isEvidence,
      createdAt: file.createdAt,
      deletedAt: file.deletedAt,
      contentBase64: content,
      bytesNote: null,
    };
  }),
];
