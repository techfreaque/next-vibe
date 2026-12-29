import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Fakturácia",
  tags: {
    payment: "platba",
    invoice: "faktúra",
    ar: "pohľadávky",
    creditNote: "dobropis",
  },
  post: {
    title: "Vystaviť dobropis",
    titleShort: "Dobropis",
    description:
      "Vystaviť úplný alebo čiastočný dobropis k zaúčtovanej faktúre. Dobropis upraví príslušnú pohľadávku, výnosy a DPH.",
    form: {
      title: "Vystaviť dobropis",
      description: "Vystaviť dobropis k existujúcej faktúre",
    },
    response: {
      success: "Dobropis bol vystavený",
      message: "Stavová správa",
      creditNote: {
        title: "Dobropis",
        subtitle: "Údaje o vystavenom dobropise",
        id: "ID dobropisu",
        invoiceId: "ID pôvodnej faktúry",
        companyId: "ID firmy",
        currency: "Mena",
        status: "Stav",
        amount: "Suma",
        reason: "Dôvod",
        createdAt: "Čas vytvorenia",
        updatedAt: "Čas aktualizácie",
      },
    },
    errors: {
      invalidCorrection: "Zadaj nižšiu cenu, ktorá zníži celkovú sumu faktúry.",
      alreadyCorrected:
        "Cena tejto položky už bola opravená. Opravu nájdeš v dobropise.",
      creditLines:
        "Zadajte položky dobropisu s kladnými množstvami a sadzbami DPH z pôvodnej faktúry.",
      creditLimit: "To je viac, než sa na tejto faktúre dá ešte dobropisovať.",
      originalPosting:
        "Pred vystavením dobropisu skontrolujte a zosúlaďte zaúčtovanie pôvodnej faktúry.",
      posting:
        "Skontrolujte menu firmy, otvorené účtovné obdobie a pôvodné účty použité pri zaúčtovaní.",
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Prihláste sa.",
      },
      validation: {
        title: "Neplatné údaje",
        description: "Skontrolujte zadané údaje.",
      },
      server: {
        title: "Chyba servera",
        description: "Nastala interná chyba servera.",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Nastala neznáma chyba.",
      },
      network: {
        title: "Chyba siete",
        description: "Skontrolujte pripojenie.",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Nemáte potrebné oprávnenie.",
      },
      notFound: {
        title: "Nenašlo sa",
        description: "Faktúra sa nenašla.",
      },
      conflict: {
        title: "Dobropis nemožno vystaviť",
        description:
          "Dobropis možno vystaviť iba k neuhradenej alebo uhradenej faktúre.",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny.",
      },
    },
    success: {
      title: "Úspech",
      description: "Dobropis bol vystavený a účtovný zápis zaúčtovaný.",
    },
    widget: {
      correctionHint: "Zadaj správnu cenu.",
      correctPrice: "Opraviť cenu na faktúre",
      chooseLine: "Ktorá položka má nesprávnu cenu?",
      newPrice: "Správna jednotková cena bez DPH",
      openAfter: "Po oprave zostáva zaplatiť {{amount}}",
      sentNote: "Dobropis bol odoslaný",
      resendNote: "Odoslať znova",
      prepareSupplement: "Pripraviť faktúru na rozdiel",
      openAfterSupplement:
        "Keď vystavíš doplnkovú faktúru, zákazník ti bude spolu dlžiť {{amount}}.",
      supplementHint:
        "Dodatočných {{amount}} vyfakturuj samostatne. Už zaznamenané platby zostanú na pôvodnej faktúre.",
      supplementLine: "{{item}} (cenový rozdiel k {{reference}})",
      sendNote: "Odoslať dobropis",
      readFailed: "Vybranú faktúru sa nepodarilo načítať",
      retryRead: "Znova načítať faktúru",
      number: "Číslo dobropisu",
      amountLabel: "{{label}} · {{amount}}",
      available: "Suma, ktorú možno dobropisovať",
      dismiss: "Zavrieť",
      namedSource: "Pôvodná faktúra {{reference}}",
      sourceInvoice: "Pôvodná faktúra",
      changeInvoice: "Zmeniť faktúru",
      openNamedNote: "Otvoriť dobropis {{reference}}",
      openNote: "Otvoriť dobropis",
      itemsHint:
        "Zmeňte množstvo alebo cenu na to, čo dobropisujete. Pred vystavením si všetko ešte skontrolujete.",
      remainsAfter: "Opravená suma faktúry {{amount}}",
      settleCredit: "Vrátiť alebo ponechať",
      reviewCredit: "Skontrolovať dobropis",
      backToItems: "Späť na položky",
      reviewStep: "Položky dobropisu",
      openNamedSource: "Otvoriť faktúru {{reference}}",
      openSource: "Otvoriť pôvodnú faktúru",
      chooseInvoice: "Vyberte vystavenú faktúru",
      modes: { amount: "Suma", items: "Vybrané položky", full: "Celá faktúra" },
      amountQuestion: "O koľko to bolo viac?",
      amountHint: "Suma s DPH. Daň sa opraví zároveň.",
      amountLimit:
        "Dobropisovať môžete najviac {{amount}}. Zadajte nižšiu sumu.",
      amountLine: "Oprava ceny k {{reference}}",
      partial: "Vybrané položky",
      creditTotal: "Suma dobropisu",
      unavailable: "K tejto faktúre už nemožno vystaviť dobropis.",
      issue: "Vystaviť dobropis",
      issued: "Dobropis bol vystavený",
      back: "Späť",
      submit: "Vystaviť dobropis",
    },
  },
  invoiceId: {
    label: "ID faktúry",
    description: "Faktúra, ku ktorej sa vystaví dobropis",
    placeholder: "Zadajte ID faktúry",
  },
  companyId: {
    label: "ID firmy",
    description: "Firma, ktorá vystavuje dobropis",
    placeholder: "Zadajte ID firmy",
  },
  reason: {
    label: "Dôvod",
    description: "Dôvod vystavenia dobropisu",
    placeholder: "Opíšte dôvod vystavenia dobropisu",
  },
  lineItems: {
    label: "Položky",
    description:
      "Nepovinné položky čiastočného dobropisu. Ak ich nevyplníte, dobropis sa vystaví na celú sumu.",
    placeholder: "",
  },
};
