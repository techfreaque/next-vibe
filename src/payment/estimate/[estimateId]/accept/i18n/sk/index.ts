import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Cenové ponuky",
  tags: { payment: "platba", estimate: "cenová ponuka" },
  post: {
    title: "Prijať cenovú ponuku",
    titleShort: "Prijať cenovú ponuku",
    description: "Označiť cenovú ponuku ako prijatú zákazníkom",
    form: {
      title: "Prijať cenovú ponuku",
      description: "Označiť cenovú ponuku ako prijatú zákazníkom",
    },
    response: {
      success: "Úspech",
      message: "Stavová správa",
      orderId: "ID objednávky",
      orderNumber: "Objednávka",
    },
    errors: {
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Požadované overenie",
      },
      validation: {
        title: "Neplatné údaje",
        description: "Neplatné parametre",
      },
      server: { title: "Chyba servera", description: "Interná chyba servera" },
      unknown: {
        title: "Neznáma chyba",
        description: "Nastala neznáma chyba",
      },
      network: {
        title: "Chyba siete",
        description: "Nastala chyba siete",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Prístup zamietnutý",
      },
      notFound: {
        title: "Nenašlo sa",
        description: "Cenová ponuka sa nenašla",
      },
      partner:
        "Kontakt zákazníka je archivovaný alebo patrí inej firme, prípadne produkt nie je v katalógu tejto firmy. Najprv opravte ponuku.",
      conflict: {
        title: "Konflikt",
        description: "Nie je možné vykonať akciu v aktuálnom stave",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny",
      },
    },
    success: {
      title: "Úspech",
      description: "Označiť cenovú ponuku ako prijatú zákazníkom",
    },
  },
  estimateId: {
    label: "ID cenovej ponuky",
    description: "Cenová ponuka, ktorej sa úkon týka",
  },
  widget: {
    cancel: "Zrušiť",
    loading: "Načítava sa cenová ponuka",
    unavailable: "Z tejto ponuky teraz nemôžeš vytvoriť objednávku.",
    total: "Spolu",
    back: "Späť",
    submit: "Prijať cenovú ponuku",
    accepted: "Cenová ponuka bola označená ako prijatá.",
    orderCreated: "Objednávka {{orderNumber}} je vytvorená a potvrdená.",
    openOrder: "Otvoriť objednávku",
    confirmOrder: "Zaznamenaj súhlas zákazníka a vytvor potvrdenú objednávku.",
    createOrder: "Vytvoriť objednávku",
    confirmMessage: "Cenová ponuka sa označí ako prijatá zákazníkom.",
  },
};
