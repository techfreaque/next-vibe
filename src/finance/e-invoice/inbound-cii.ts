/**
 * Renames a Cross-Industry Invoice (ZUGFeRD, Factur-X, XRechnung CII) into the
 * UBL tree the inbound parser reads, so both syntaxes pass the same checks.
 * Pure: element tree in, element tree out.
 */

import type { XmlElement } from "./inbound-ubl";

function child(
  node: XmlElement | undefined,
  ...names: string[]
): XmlElement | undefined {
  let current = node;
  for (const name of names) {
    current = current?.children.find((entry) => entry.localName === name);
  }
  return current;
}

function all(node: XmlElement | undefined, name: string): XmlElement[] {
  return node?.children.filter((entry) => entry.localName === name) ?? [];
}

function text(node: XmlElement | undefined): string {
  return node?.textParts.join("").trim() ?? "";
}

function element(
  name: string,
  content: ReadonlyArray<XmlElement | undefined> | string,
  attrs: ReadonlyArray<readonly [string, string]> = [],
): XmlElement | undefined {
  const children =
    typeof content === "string"
      ? []
      : content.filter((entry): entry is XmlElement => entry !== undefined);
  const value = typeof content === "string" ? content : "";
  return value || children.length > 0
    ? {
        rawName: name,
        localName: name,
        attrs: new Map(attrs),
        children,
        textParts: value ? [value] : [],
      }
    : undefined;
}

/** The same text under the UBL name, with its attributes. */
function as(
  name: string,
  node: XmlElement | undefined,
): XmlElement | undefined {
  return element(name, text(node), node ? [...node.attrs] : []);
}

/** CII writes dates as 20270131 (format 102). */
function day(
  name: string,
  node: XmlElement | undefined,
): XmlElement | undefined {
  const value = text(child(node, "DateTimeString"));
  return element(name, value.replace(/^(\d{4})(\d{2})(\d{2})$/u, "$1-$2-$3"));
}

function party(node: XmlElement | undefined): XmlElement | undefined {
  const address = child(node, "PostalTradeAddress");
  const contact = child(node, "DefinedTradeContact");
  return element("Party", [
    as("EndpointID", child(node, "URIUniversalCommunication", "URIID")),
    element("PartyName", [as("Name", child(node, "Name"))]),
    element("PostalAddress", [
      as("StreetName", child(address, "LineOne")),
      as("AdditionalStreetName", child(address, "LineTwo")),
      as("CityName", child(address, "CityName")),
      as("PostalZone", child(address, "PostcodeCode")),
      element("Country", [
        as("IdentificationCode", child(address, "CountryID")),
      ]),
    ]),
    ...all(node, "SpecifiedTaxRegistration").map((registration) => {
      const id = child(registration, "ID");
      return element("PartyTaxScheme", [
        as("CompanyID", id),
        element("TaxScheme", [
          element("ID", id?.attrs.get("schemeID") === "VA" ? "VAT" : "FC"),
        ]),
      ]);
    }),
    element("PartyLegalEntity", [
      as("RegistrationName", child(node, "Name")),
      as("CompanyID", child(node, "SpecifiedLegalOrganization", "ID")),
    ]),
    element("Contact", [
      as(
        "Telephone",
        child(contact, "TelephoneUniversalCommunication", "CompleteNumber"),
      ),
      as(
        "ElectronicMail",
        child(contact, "EmailURIUniversalCommunication", "URIID"),
      ),
    ]),
  ]);
}

function taxCategory(
  name: string,
  tax: XmlElement | undefined,
): XmlElement | undefined {
  return element(name, [
    as("ID", child(tax, "CategoryCode")),
    as("Percent", child(tax, "RateApplicablePercent")),
    as("TaxExemptionReasonCode", child(tax, "ExemptionReasonCode")),
    as("TaxExemptionReason", child(tax, "ExemptionReason")),
  ]);
}

/** A discount or surcharge, on the whole document or on a price. */
export function ciiAllowanceCharge(node: XmlElement): XmlElement | undefined {
  return element("AllowanceCharge", [
    element(
      "ChargeIndicator",
      text(child(node, "ChargeIndicator", "Indicator")),
    ),
    as("AllowanceChargeReason", child(node, "Reason")),
    as("Amount", child(node, "ActualAmount")),
    taxCategory("TaxCategory", child(node, "CategoryTradeTax")),
  ]);
}

export function ciiAsUbl(root: XmlElement): XmlElement {
  const context = child(root, "ExchangedDocumentContext");
  const header = child(root, "ExchangedDocument");
  const transaction = child(root, "SupplyChainTradeTransaction");
  const agreement = child(transaction, "ApplicableHeaderTradeAgreement");
  const delivery = child(transaction, "ApplicableHeaderTradeDelivery");
  const settlement = child(transaction, "ApplicableHeaderTradeSettlement");
  const sums = child(
    settlement,
    "SpecifiedTradeSettlementHeaderMonetarySummation",
  );
  const terms = child(settlement, "SpecifiedTradePaymentTerms");
  const means = child(settlement, "SpecifiedTradeSettlementPaymentMeans");
  const referenced = child(settlement, "InvoiceReferencedDocument");
  const isCredit = text(child(header, "TypeCode")) === "381";
  const currency = text(child(settlement, "InvoiceCurrencyCode"));

  const lines = all(transaction, "IncludedSupplyChainTradeLineItem").map(
    (line) => {
      const price = child(
        line,
        "SpecifiedLineTradeAgreement",
        "NetPriceProductTradePrice",
      );
      const quantity = child(
        line,
        "SpecifiedLineTradeDelivery",
        "BilledQuantity",
      );
      const lineSettlement = child(line, "SpecifiedLineTradeSettlement");
      return element(isCredit ? "CreditNoteLine" : "InvoiceLine", [
        as("ID", child(line, "AssociatedDocumentLineDocument", "LineID")),
        as(isCredit ? "CreditedQuantity" : "InvoicedQuantity", quantity),
        as(
          "LineExtensionAmount",
          child(
            lineSettlement,
            "SpecifiedTradeSettlementLineMonetarySummation",
            "LineTotalAmount",
          ),
        ),
        element("Item", [
          as("Name", child(line, "SpecifiedTradeProduct", "Name")),
          as(
            "Description",
            child(line, "SpecifiedTradeProduct", "Description"),
          ),
          taxCategory(
            "ClassifiedTaxCategory",
            child(lineSettlement, "ApplicableTradeTax"),
          ),
        ]),
        element("Price", [
          as("PriceAmount", child(price, "ChargeAmount")),
          as("BaseQuantity", child(price, "BasisQuantity")),
        ]),
      ]);
    },
  );

  const taxTotal = child(sums, "TaxTotalAmount");
  const ubl = element(isCredit ? "CreditNote" : "Invoice", [
    as(
      "CustomizationID",
      child(context, "GuidelineSpecifiedDocumentContextParameter", "ID"),
    ),
    as("ID", child(header, "ID")),
    day("IssueDate", child(header, "IssueDateTime")),
    day("DueDate", child(terms, "DueDateDateTime")),
    as(
      isCredit ? "CreditNoteTypeCode" : "InvoiceTypeCode",
      child(header, "TypeCode"),
    ),
    ...all(header, "IncludedNote").map((note) =>
      as("Note", child(note, "Content")),
    ),
    element("DocumentCurrencyCode", currency),
    as("BuyerReference", child(agreement, "BuyerReference")),
    element("BillingReference", [
      element("InvoiceDocumentReference", [
        as("ID", child(referenced, "IssuerAssignedID")),
        day("IssueDate", child(referenced, "FormattedIssueDateTime")),
      ]),
    ]),
    element("AccountingSupplierParty", [
      party(child(agreement, "SellerTradeParty")),
    ]),
    element("AccountingCustomerParty", [
      party(child(agreement, "BuyerTradeParty")),
    ]),
    element("Delivery", [
      day(
        "ActualDeliveryDate",
        child(delivery, "ActualDeliverySupplyChainEvent", "OccurrenceDateTime"),
      ),
    ]),
    element("PaymentMeans", [
      as("PaymentMeansCode", child(means, "TypeCode")),
      as("PaymentID", child(settlement, "PaymentReference")),
      element("PayeeFinancialAccount", [
        as("ID", child(means, "PayeePartyCreditorFinancialAccount", "IBANID")),
        element("FinancialInstitutionBranch", [
          as(
            "ID",
            child(means, "PayeeSpecifiedCreditorFinancialInstitution", "BICID"),
          ),
        ]),
      ]),
    ]),
    ...all(settlement, "SpecifiedTradeAllowanceCharge").map(ciiAllowanceCharge),
    element("TaxTotal", [
      element("TaxAmount", text(taxTotal), taxTotal ? [...taxTotal.attrs] : []),
      ...all(settlement, "ApplicableTradeTax").map((tax) =>
        element("TaxSubtotal", [
          as("TaxableAmount", child(tax, "BasisAmount")),
          as("TaxAmount", child(tax, "CalculatedAmount")),
          taxCategory("TaxCategory", tax),
        ]),
      ),
    ]),
    element("LegalMonetaryTotal", [
      as("LineExtensionAmount", child(sums, "LineTotalAmount")),
      as("AllowanceTotalAmount", child(sums, "AllowanceTotalAmount")),
      as("ChargeTotalAmount", child(sums, "ChargeTotalAmount")),
      as("TaxExclusiveAmount", child(sums, "TaxBasisTotalAmount")),
      as("TaxInclusiveAmount", child(sums, "GrandTotalAmount")),
      as("PrepaidAmount", child(sums, "TotalPrepaidAmount")),
      as("PayableRoundingAmount", child(sums, "RoundingAmount")),
      as("PayableAmount", child(sums, "DuePayableAmount")),
    ]),
    ...lines,
  ]);
  return ubl ?? root;
}
