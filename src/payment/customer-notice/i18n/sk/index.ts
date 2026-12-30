import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  emailTemplate: {
    name: "Oznámenie o platbe",
    description:
      "E-maily o platbách, ktoré posielame sami: potvrdenie s faktúrou, vrátenie peňazí s dobropisom, neúspešné obnovenie, zrušenie, koniec plánu",
    category: "Platby",
    preview: {
      kind: {
        planChangeScheduled: "Zmena plánu je naplánovaná",
        planChangeReminder: "Zmena plánu sa blíži",
        partialCryptoCredit: "Platba kryptomenou bola pripísaná",
        label: "Druh",
        description: "O akej platobnej udalosti e-mail je",
        receipt: "Potvrdenie platby",
        refund: "Vrátenie peňazí",
        delayedPaymentFailed: "Čakajúca platba neprešla",
        paymentFailed: "Neúspešná platba za obnovenie",
        cancelScheduled: "Plán zrušený, aktívny do konca obdobia",
        planEndsSoon: "Jednorazovo zaplatený plán čoskoro skončí",
        renewalReminder: "Pripomienka obnovenia",
        planEnded: "Plán skončil",
      },
      privateName: {
        label: "Meno",
        description: "Krstné meno zákazníka",
      },
      itemName: {
        label: "Plán alebo balík",
        description: "Za čo zákazník zaplatil",
      },
      amount: {
        label: "Suma",
        description: "Naformátovaná suma (potvrdenie a vrátenie)",
      },
      date: {
        label: "Dátum",
        description:
          "Deň platby, deň vrátenia, koniec ochrannej lehoty alebo koniec prístupu",
      },
      processorName: {
        label: "Spracovateľ platieb",
        description: "Názov na výpise z karty",
      },
      documentUrl: {
        label: "Odkaz na doklad",
        description: "Odkaz na faktúru alebo dobropis",
      },
      accountUrl: {
        label: "Odkaz na účet",
        description: "Odkaz na stránku predplatného zákazníka",
      },
    },
  },

  email: {
    planChangeScheduled: {
      internalTitle: "Naplánovaná zmena predplatného",
      subject: "Zmena plánu je naplánovaná",
      headline: "Zmena plánu je naplánovaná",
      previewText:
        "Dňa {{date}} prejdete na plán {{itemName}}. V ten deň zaplatíte {{amount}}.",
      body: "Dňa {{date}} prejdete na plán {{itemName}}. V ten deň zaplatíte {{amount}}.",
      next: "Dnes nič neplatíte. Dovtedy vám zostáva aktuálny plán aj kredity. Zmenu môžete zrušiť na stránke predplatného, kým nenadobudne účinnosť.",
      cta: "Spravovať predplatné",
    },
    planChangeReminder: {
      subject: "Zmena plánu sa blíži",
      headline: "Zmena plánu sa blíži",
      previewText:
        "Dňa {{date}} prejdete na plán {{itemName}}. V ten deň zaplatíte {{amount}}.",
      body: "Dňa {{date}} prejdete na plán {{itemName}}. V ten deň zaplatíte {{amount}}.",
      next: "Zmenu môžete zrušiť na stránke predplatného, kým nenadobudne účinnosť.",
      cta: "Spravovať predplatné",
    },
    partialCryptoCredit: {
      reference: "Referenčné číslo NOWPayments {{itemName}}.",
      details:
        "Dostali sme {{received}} z {{expected}} {{currency}}. Chýba {{shortfall}} {{currency}}. Za tento nákup sme pridelili {{amount}} z {{fullCredits}} kreditov.",
      active:
        "Váš plán bol aktivovaný na bežné fakturačné obdobie. Ďalšie obnovenie bude za plnú cenu.",
      remainderHelp: "Kontaktujte podporu a doplaťte zvyšok",
      subject: "Platbu kryptomenou sme pripísali ako kredity",
      previewText: "Do zostatku sme pripísali {{amount}} kreditov.",
      headline: "Platba kryptomenou bola pripísaná",
      body: "Dostali sme menej, než bola suma uvedená pri platbe. Mrzí nás to. Za prijatú sumu sme vám pripísali {{amount}} kreditov.",
      next: "Pôvodný nákup zostáva nedokončený. Kredity môžete použiť zo svojho zostatku. Referenčné číslo NOWPayments {{itemName}}.",
      cta: "Zobraziť kredity",
    },
    greeting: "Ahoj {{privateName}},",
    greetingNoName: "Ahoj,",
    processor:
      "Platby kartou pre nás spracúva {{processorName}}, preto na výpise z karty uvidíš platbu od {{processorName}}.",
    help: "Otázky? Stačí odpovedať na tento e-mail.",
    signoff: "Tím {{appName}}",
    receipt: {
      subject: "Potvrdenie platby {{appName}}",
      previewText: "Prijali sme {{amount}} za {{itemName}}.",
      headline: "Platba prijatá",
      body: "Dňa {{date}} sme prijali {{amount}} za {{itemName}}. Ďakujeme!",
      next: "Tvoja faktúra je pripravená. Plán a kredity nájdeš vo svojom účte.",
      documentCta: "Zobraziť faktúru",
      cta: "Otvoriť účet",
    },
    refund: {
      subject: "Vrátenie peňazí od {{appName}}",
      previewText: "Vrátili sme ti {{amount}} za {{itemName}}.",
      headline: "Peniaze sme vrátili",
      body: "Dňa {{date}} sme ti vrátili {{amount}} za {{itemName}}.",
      next: "Peniaze idú späť na kartu použitú pri platbe. Banke môže trvať 5 až 10 pracovných dní, kým ich zobrazí.",
      documentCta: "Zobraziť dobropis",
      cta: "Otvoriť účet",
    },
    delayedPaymentFailed: {
      subject: "Vaša platba za {{appName}} neprešla",
      previewText: "Platba neprešla. Môžete zvoliť iný spôsob platby.",
      headline: "Vaša platba neprešla",
      body: "Poskytovateľ nedokončil spracovanie vašej platby.",
      next: "V účte si skontrolujte predplatné alebo kredity a zvoľte iný spôsob platby.",
      cta: "Otvoriť účet",
    },
    paymentFailed: {
      subject: "Platba za obnovenie {{appName}} neprešla",
      previewText: "Aktualizuj kartu, aby ti {{itemName}} zostal.",
      headline: "Platba za obnovenie neprešla",
      body: "Za {{itemName}} sa nám nepodarilo strhnúť platbu z tvojej karty. Plán zostáva aktívny do {{date}}.",
      next: "Do tohto dňa si vo svojom účte aktualizuj spôsob platby, aby ti zostal plán aj mesačné kredity.",
      cta: "Aktualizovať spôsob platby",
    },
    planCreditExpiry:
      "Kredity z plánu vypršia na konci obdobia, na ktoré si ich dostal. Pri ročnom pláne vypršia kredity za každý mesiac na konci príslušného mesiaca predplatného. Nevyužité kredity z plánu sa neprenášajú do ďalšieho obdobia. Trvalé kredity vrátane kreditov zo samostatne kúpených balíkov zostávajú na tvojom účte a nikdy nevypršia.",
    cancelScheduled: {
      subject: "Tvoj plán {{appName}} sa už neobnoví",
      previewText: "{{itemName}} zostáva aktívny do {{date}}.",
      headline: "Tvoj plán je zrušený",
      body: "{{itemName}} sa už neobnoví a nič ďalšie ti nestrhneme. Plán zostáva aktívny do {{date}}.",
      next: "Plán si môžeš kedykoľvek znova vybrať v tom istom účte.",
      cta: "Otvoriť účet",
    },
    renewalReminder: {
      subject: "Tvoj plán {{appName}} sa obnoví {{date}}",
      previewText:
        "{{itemName}} sa obnoví {{date}}. Ak si ho chceš nechať, nemusíš nič robiť.",
      headline: "Tvoj plán sa čoskoro obnoví",
      body: "{{itemName}} sa obnoví {{date}}. V ten deň ti znova strhneme platbu z karty a mesačné kredity sa doplnia.",
      bodyWithAmount:
        "{{itemName}} sa obnoví {{date}}. V ten deň ti z karty strhneme {{amount}} a mesačné kredity sa doplnia.",
      next: "Zostávaš? Nemusíš nič robiť. Ak chceš obnovenie zastaviť, otvor stránku predplatného pred {{date}}.",
      cta: "Otvoriť predplatné",
    },
    planEndsSoon: {
      subject: "Tvoj plán {{appName}} skončí {{date}}",
      previewText:
        "{{itemName}} platí do {{date}}. Na pokračovanie stačí jedna platba.",
      headline: "Tvoj plán čoskoro skončí",
      body: "{{itemName}} platí do {{date}}. Platba bola jednorazová, takže automaticky nič nestrhneme.",
      next: "Chceš pokračovať? Zaplať ďalších 30 dní už teraz. Začnú sa, keď uplynú tie súčasné. Ak nie, nechaj plán jednoducho skončiť.",
      cta: "Pokračovať v pláne",
    },
    planEnded: {
      subject: "Tvoj plán {{appName}} skončil",
      previewText: "{{itemName}} skončil.",
      headline: "Tvoj plán skončil",
      body: "{{itemName}} skončil {{date}} a už ti zaň nič nestrhneme.",
      next: "Plán si môžeš kedykoľvek znova vybrať v tom istom účte.",
      cta: "Pozrieť plány",
    },
  },
};
