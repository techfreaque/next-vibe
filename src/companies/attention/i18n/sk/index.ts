import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Treba vybaviť",
  titleShort: "Na vybavenie",
  description:
    "Čo je vo vašej firme otvorené: faktúry po splatnosti, faktúry dodávateľov na schválenie, bankové pohyby na zaúčtovanie a blížiace sa priznania.",
  tag: "na vybavenie",
  companyId: {
    label: "Firma",
    description: "Firma, ktorej otvorené úlohy sa zobrazia",
  },
  response: {
    items: "Otvorené položky",
  },
  items: {
    overdueInvoices: "Faktúry odberateľom po splatnosti",
    billsToApprove: "Faktúry dodávateľov na schválenie",
    billsToPay: "Schválené faktúry na úhradu",
    bankLinesToBook: "Bankové pohyby na zaúčtovanie",
    documentsToReview: "Doklady dodávateľov na kontrolu",
    mailBillsToReview: "Faktúry zo schránky na kontrolu",
    expenseReportsToApprove: "Vyúčtovania výdavkov na schválenie",
    draftJournalEntries: "Rozpracované účtovné zápisy",
    taxFilingsDue: "Daňové priznania na podanie",
    unresolvedErrors: "Nevyriešené chyby",
    openSupportTickets: "Požiadavky na podporu bez odpovede",
    subscriptionsCanceledToday: "Dnes zrušené predplatné",
  },
  widget: {
    empty: "Teraz na vás nič nečaká.",
    nextDue: "Najbližší termín {{date}}",
    open: "Otvoriť",
    loading: "Kontrolujeme otvorené úlohy…",
    selectCompany: "Vyberte firmu, aby ste videli jej otvorené úlohy.",
  },
  success: {
    title: "Otvorené úlohy načítané",
    description: "Všetko, čo potrebuje pozornosť",
  },
  errors: {
    unauthorized: { title: "Neprihlásený", description: "Najprv sa prihláste" },
    validation: { title: "Neplatný vstup", description: "Skontrolujte firmu" },
    forbidden: {
      title: "Bez prístupu",
      description: "Nie ste členom tejto firmy",
    },
    server: {
      title: "Chyba servera",
      description: "Otvorené úlohy sa nepodarilo načítať",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Niečo sa pokazilo",
    },
    conflict: { title: "Konflikt", description: "Konflikt údajov" },
    network: {
      title: "Chyba siete",
      description: "Server je nedostupný",
    },
    notFound: { title: "Nenájdené", description: "Firma sa nenašla" },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Máte neuložené zmeny",
    },
  },
};
