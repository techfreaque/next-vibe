/**
 * Cross-Industry Invoice (UN/CEFACT CII D16B) writer: the XML inside a
 * ZUGFeRD / Factur-X PDF and the second XRechnung syntax. It writes the same
 * model as the UBL export, so both say the same. Pure: input in, XML out.
 */

import {
  clean,
  compact,
  documentEndpoint,
  escapeXml,
  money,
  percent,
  prepareEInvoice,
  type UblInvoiceInput,
  type UblParty,
  XRECHNUNG_CUSTOMIZATION_ID,
} from "./ubl";

const EN16931_GUIDELINE = "urn:cen.eu:en16931:2017";

export type CiiProfile = "en16931" | "xrechnung";

type Node = string | null;

function wrap(
  tag: string,
  children: readonly Node[],
  attrs?: string,
): string | null {
  const parts = children.filter((child): child is string => Boolean(child));
  return parts.length > 0
    ? `<${tag}${attrs ? ` ${attrs}` : ""}>${parts.join("")}</${tag}>`
    : null;
}

function el(
  tag: string,
  content: string | null | undefined,
  attrs?: string,
): Node {
  const value = clean(content);
  return value === null
    ? null
    : `<${tag}${attrs ? ` ${attrs}` : ""}>${escapeXml(value)}</${tag}>`;
}

function date(tag: string, isoDate: string | null): Node {
  const value = clean(isoDate);
  return value
    ? `<${tag}><udt:DateTimeString format="102">${value.replaceAll("-", "").slice(0, 8)}</udt:DateTimeString></${tag}>`
    : null;
}

function amount(tag: string, cents: number): string {
  return `<${tag}>${money(cents)}</${tag}>`;
}

function address(value: UblParty | null): Node {
  return wrap("ram:PostalTradeAddress", [
    el("ram:PostcodeCode", value?.postalCode),
    el("ram:LineOne", value?.addressLine1),
    el("ram:LineTwo", value?.addressLine2),
    el("ram:CityName", value?.city),
    el("ram:CountryID", value?.country?.trim().toUpperCase()),
  ]);
}

function party(
  tag: "ram:SellerTradeParty" | "ram:BuyerTradeParty",
  value: UblParty | null,
  profile: CiiProfile,
  identifier: string | null,
  includeVat: boolean,
): Node {
  const seller = tag === "ram:SellerTradeParty";
  const endpoint = documentEndpoint(
    value,
    profile === "xrechnung" ? "xrechnung" : "peppol",
  );
  const vat = compact(value?.vatNumber);
  const taxId = clean(value?.taxId);
  return wrap(tag, [
    el("ram:ID", identifier),
    el("ram:Name", value?.name),
    wrap("ram:SpecifiedLegalOrganization", [
      el("ram:ID", compact(value?.registrationNumber)),
    ]),
    seller
      ? wrap("ram:DefinedTradeContact", [
          el("ram:PersonName", value?.name),
          wrap("ram:TelephoneUniversalCommunication", [
            el("ram:CompleteNumber", value?.phone),
          ]),
          wrap("ram:EmailURIUniversalCommunication", [
            el("ram:URIID", value?.email),
          ]),
        ])
      : null,
    address(value),
    endpoint
      ? wrap("ram:URIUniversalCommunication", [
          el("ram:URIID", endpoint.id, `schemeID="${endpoint.scheme}"`),
        ])
      : null,
    includeVat && vat
      ? wrap("ram:SpecifiedTaxRegistration", [
          el("ram:ID", vat, 'schemeID="VA"'),
        ])
      : null,
    seller && includeVat && taxId
      ? wrap("ram:SpecifiedTaxRegistration", [
          el("ram:ID", taxId, 'schemeID="FC"'),
        ])
      : null,
  ]);
}

export function buildCiiInvoice(
  input: UblInvoiceInput,
  profile: CiiProfile = "en16931",
): string {
  const doc = prepareEInvoice(input);
  const currency = escapeXml(doc.currency);
  const notes = input.notes
    .map((note) => note.trim())
    .filter(Boolean)
    .map((note) => wrap("ram:IncludedNote", [el("ram:Content", note)]));

  const lines = doc.lines.map((line, index) =>
    wrap("ram:IncludedSupplyChainTradeLineItem", [
      wrap("ram:AssociatedDocumentLineDocument", [
        el("ram:LineID", String(index + 1)),
      ]),
      wrap("ram:SpecifiedTradeProduct", [el("ram:Name", line.name)]),
      wrap("ram:SpecifiedLineTradeAgreement", [
        wrap("ram:NetPriceProductTradePrice", [
          `<ram:ChargeAmount>${line.price.toFixed(6)}</ram:ChargeAmount>`,
        ]),
      ]),
      wrap("ram:SpecifiedLineTradeDelivery", [
        `<ram:BilledQuantity unitCode="${line.unitCode}">${line.quantity}</ram:BilledQuantity>`,
      ]),
      wrap("ram:SpecifiedLineTradeSettlement", [
        wrap("ram:ApplicableTradeTax", [
          el("ram:TypeCode", "VAT"),
          el("ram:CategoryCode", line.category),
          line.category === "O"
            ? null
            : el(
                "ram:RateApplicablePercent",
                percent(line.category === "S" ? line.rate : 0),
              ),
        ]),
        wrap("ram:SpecifiedTradeSettlementLineMonetarySummation", [
          amount("ram:LineTotalAmount", line.netCents),
        ]),
      ]),
    ]),
  );

  const taxes = doc.groups.map((group) =>
    wrap("ram:ApplicableTradeTax", [
      amount("ram:CalculatedAmount", group.taxCents),
      el("ram:TypeCode", "VAT"),
      el("ram:ExemptionReason", group.reason),
      amount("ram:BasisAmount", group.taxableCents),
      el("ram:CategoryCode", group.category),
      el("ram:ExemptionReasonCode", group.reasonCode),
      group.category === "O"
        ? null
        : el("ram:RateApplicablePercent", percent(group.rate)),
    ]),
  );

  const supplyDate = clean(input.supplyDate);
  const agreement = wrap("ram:ApplicableHeaderTradeAgreement", [
    el("ram:BuyerReference", input.buyerReference),
    party(
      "ram:SellerTradeParty",
      input.seller,
      profile,
      doc.sellerIdentifier,
      doc.includeVat,
    ),
    party("ram:BuyerTradeParty", input.buyer, profile, null, doc.includeVat),
  ]);
  const delivery =
    wrap("ram:ApplicableHeaderTradeDelivery", [
      doc.shipTo ? wrap("ram:ShipToTradeParty", [address(doc.shipTo)]) : null,
      supplyDate
        ? wrap("ram:ActualDeliverySupplyChainEvent", [
            date("ram:OccurrenceDateTime", supplyDate),
          ])
        : null,
    ]) ?? "<ram:ApplicableHeaderTradeDelivery/>";
  const settlement = wrap("ram:ApplicableHeaderTradeSettlement", [
    el("ram:PaymentReference", input.number),
    el("ram:InvoiceCurrencyCode", doc.currency),
    doc.paymentMeansCode
      ? wrap("ram:SpecifiedTradeSettlementPaymentMeans", [
          el("ram:TypeCode", doc.paymentMeansCode),
          wrap("ram:PayeePartyCreditorFinancialAccount", [
            el("ram:IBANID", doc.iban),
          ]),
          doc.iban
            ? wrap("ram:PayeeSpecifiedCreditorFinancialInstitution", [
                el("ram:BICID", input.bic),
              ])
            : null,
        ])
      : null,
    ...taxes,
    wrap("ram:SpecifiedTradePaymentTerms", [
      el("ram:Description", input.paymentUrl),
      date("ram:DueDateDateTime", input.dueDate),
    ]),
    wrap("ram:SpecifiedTradeSettlementHeaderMonetarySummation", [
      amount("ram:LineTotalAmount", doc.totals.lineExtensionCents),
      amount("ram:TaxBasisTotalAmount", doc.totals.lineExtensionCents),
      `<ram:TaxTotalAmount currencyID="${currency}">${money(doc.totals.taxCents)}</ram:TaxTotalAmount>`,
      amount("ram:GrandTotalAmount", doc.totals.taxInclusiveCents),
      doc.totals.prepaidCents
        ? amount("ram:TotalPrepaidAmount", doc.totals.prepaidCents)
        : null,
      amount("ram:DuePayableAmount", doc.totals.payableCents),
    ]),
    input.originalInvoice
      ? wrap("ram:InvoiceReferencedDocument", [
          el("ram:IssuerAssignedID", input.originalInvoice.number),
          input.originalInvoice.issueDate
            ? `<ram:FormattedIssueDateTime><qdt:DateTimeString format="102">${input.originalInvoice.issueDate.replaceAll("-", "")}</qdt:DateTimeString></ram:FormattedIssueDateTime>`
            : null,
        ])
      : null,
  ]);

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rsm:CrossIndustryInvoice xmlns:rsm="urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100" xmlns:ram="urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100" xmlns:udt="urn:un:unece:uncefact:data:standard:UnqualifiedDataType:100" xmlns:qdt="urn:un:unece:uncefact:data:standard:QualifiedDataType:100">',
    wrap("rsm:ExchangedDocumentContext", [
      profile === "xrechnung"
        ? wrap("ram:BusinessProcessSpecifiedDocumentContextParameter", [
            el("ram:ID", "urn:fdc:peppol.eu:2017:poacc:billing:01:1.0"),
          ])
        : null,
      wrap("ram:GuidelineSpecifiedDocumentContextParameter", [
        el(
          "ram:ID",
          profile === "xrechnung"
            ? XRECHNUNG_CUSTOMIZATION_ID
            : EN16931_GUIDELINE,
        ),
      ]),
    ]),
    wrap("rsm:ExchangedDocument", [
      el("ram:ID", input.number),
      el("ram:TypeCode", doc.typeCode),
      date("ram:IssueDateTime", input.issueDate),
      ...notes,
    ]),
    wrap("rsm:SupplyChainTradeTransaction", [
      ...lines,
      agreement,
      delivery,
      settlement,
    ]),
    "</rsm:CrossIndustryInvoice>",
    "",
  ].join("\n");
}
