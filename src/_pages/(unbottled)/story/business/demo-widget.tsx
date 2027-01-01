"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JSX } from "react";
import { useMemo } from "react";

import { AppSample } from "@/_pages/_components/samples/app-sample";
import type { AppSamples } from "@/_pages/_components/samples/app-samples";

import { BusinessDemoChat } from "./demo-chat";
import {
  bankDemo,
  billDemo,
  type BusinessDemo,
  contactsDemo,
  contractsDemo,
  crmDemo,
  documentsDemo,
  employeesDemo,
  expensesDemo,
  inventoryDemo,
  invoiceDemo,
  newsletterDemo,
  notificationsDemo,
  payrollDemo,
  posDemo,
  productsDemo,
  projectsDemo,
  purchasingDemo,
  reportsDemo,
  salesOrdersDemo,
  settingsDemo,
  supportDemo,
  taxDemo,
} from "./demo-data";
import { scopedTranslation } from "./i18n";

function studioSamples(locale: CountryLanguage): AppSamples {
  const { t } = scopedTranslation.scopedT(locale);
  return {
    invoices: invoiceDemo,
    bills: billDemo,
    bank: bankDemo(t("sample.account")),
    reports: reportsDemo(t("sample.sales"), t("sample.materials")),
    crm: crmDemo(t("sample.stage"), t("sample.opportunity")),
    pos: posDemo(t("sample.terminal")),
    projects: projectsDemo({
      project: t("sample.project"),
      table: t("sample.taskTable"),
      delivery: t("sample.taskDelivery"),
    }),
    employees: employeesDemo({
      carpenter: t("sample.carpenter"),
      shopAssistant: t("sample.shopAssistant"),
      workshop: t("sample.workshop"),
      shop: t("sample.shop"),
    }),
    payroll: payrollDemo,
    salesOrders: salesOrdersDemo(),
    contacts: contactsDemo(),
    purchasing: purchasingDemo(),
    contracts: contractsDemo(t("sample.project")),
    expenses: expensesDemo({
      trip: t("sample.expenseTrip"),
      supplies: t("sample.expenseSupplies"),
    }),
    tax: taxDemo(),
    products: productsDemo({
      table: t("sample.productTable"),
      bench: t("sample.productBench"),
      assembly: t("sample.taskDelivery"),
      piece: t("sample.unitPiece"),
      hour: t("sample.unitHour"),
    }),
    inventory: inventoryDemo({
      table: t("sample.productTable"),
      boards: t("sample.stockBoards"),
      warehouse: t("sample.warehouse"),
    }),
    documents: documentsDemo({
      signed: t("sample.documentSigned"),
      delivery: t("sample.documentDelivery"),
    }),
    notifications: notificationsDemo({
      endingTitle: t("sample.notifyEndingTitle"),
      endingBody: t("sample.notifyEndingBody"),
      noticeTitle: t("sample.notifyNoticeTitle"),
      noticeBody: t("sample.notifyNoticeBody"),
    }),
    support: supportDemo({
      title: t("sample.ticketTitle"),
      reply: t("sample.ticketReply"),
    }),
    newsletter: newsletterDemo,
    settings: settingsDemo(),
  };
}

export function BusinessDemoWidget({
  demo,
  locale,
}: {
  demo: BusinessDemo;
  locale: CountryLanguage;
}): JSX.Element {
  const samples = useMemo(() => studioSamples(locale), [locale]);
  return demo === "chat" ? (
    <BusinessDemoChat locale={locale} />
  ) : (
    <AppSample sample={demo} samples={samples} locale={locale} />
  );
}
