/** Steps several ledger tests share: a customer abroad and an issued invoice. */

import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { PartnerKind } from "@/contacts/enum";
import contactCreateDefinition from "@/contacts/partner/create/definition";
import {
  ok,
  todayUtc,
  type WorkflowCompany,
} from "@/erp-workflows/tests/month-fixture";
import invoiceCreateDefinition from "@/payment/invoice/create/definition";
import { VatTreatment, type VatTreatmentValue } from "@/tax/compliance/enum";

export async function issueInvoice(
  company: WorkflowCompany,
  partnerId: string,
  lines: readonly { unitPrice: number; taxRate: number; quantity?: number }[],
  vatTreatment: typeof VatTreatmentValue = VatTreatment.DOMESTIC,
): Promise<string> {
  const created = await ok(
    "invoice create",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: invoiceCreateDefinition.POST,
      user: company.admin,
      data: {
        companyId: company.companyId,
        partnerId,
        currency: "EUR",
        supplyDate: todayUtc(),
        vatTreatment,
        issueNow: true,
        lineItems: lines.map(({ unitPrice, taxRate, quantity }, index) => ({
          description: `Item ${index + 1}`,
          quantity: quantity ?? 1,
          unitPrice,
          taxRate,
        })),
      },
    }),
  );
  return created.invoice.id;
}

export async function createPartner(company: WorkflowCompany): Promise<string> {
  const created = await ok(
    "contact create",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: contactCreateDefinition.POST,
      user: company.admin,
      data: {
        companyId: company.companyId,
        kind: PartnerKind.COMPANY,
        isCustomer: true,
        isVendor: true,
        name: "Huis en Hout B.V.",
        country: "NL",
        vatNumber: "NL123456789B01",
        addressLine1: "Voorbeeldstraat 1",
        postalCode: "1011 AB",
        city: "Amsterdam",
      },
    }),
  );
  return created.partner.id;
}
