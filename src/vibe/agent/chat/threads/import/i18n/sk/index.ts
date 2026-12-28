import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    threads: "Vlákna",
    import: "Import",
  },
  enums: {
    source: {
      chatgpt: "ChatGPT",
      claude: "Claude",
    },
  },
  post: {
    title: "Importovať históriu chatov",
    titleShort: "Importovať chaty",
    description:
      "Prenes si históriu z ChatGPT alebo Claude zo súboru ZIP či conversations.json. Chaty sa uložia do súkromného priečinka s pôvodnými dátumami. Pri opakovanom importe sa už uložené chaty preskočia.",
    intro:
      "Prines si históriu z ChatGPT a Claude. A pokračuj v rozhovore bez cenzúry.",
    supported: "Vyber súbor ZIP alebo conversations.json.",
    howTo: {
      title: "Ako získať export",
      chatgpt:
        "ChatGPT: V nastaveniach správy údajov požiadaj o export. Súbor si stiahni z odkazu v e-maile.",
      claude:
        "Claude: V nastaveniach súkromia požiadaj o export. Súbor si stiahni z odkazu v e-maile.",
      privacy:
        "Chaty sa uložia do súkromného priečinka. Namiesto obrázkov a príloh uvidíš krátku poznámku. Nahraný súbor po spracovaní vymažeme.",
    },
    conversations: {
      label: "Súbor s históriou chatov",
      description:
        "Súbor aj chaty po rozbalení archívu môžu mať najviac {{limit}} MiB.",
      validation: {
        required: "Vyber súbor ZIP alebo conversations.json.",
        tooLarge: "Súbor alebo rozbalené chaty presahujú {{limit}} MiB.",
      },
    },
    picker: {
      prompt: "Presuň sem súbor s históriou alebo ho vyber",
      choose: "Vybrať súbor",
      change: "Zmeniť súbor",
      clear: "Odstrániť súbor",
    },
    response: {
      source: { content: "Zdroj" },
      folderId: { content: "ID priečinka" },
      folderUrl: { content: "Otvoriť priečinok" },
      imported: { content: "Importované konverzácie" },
      duplicates: { content: "Už importované" },
      messages: { content: "Importované správy" },
      failed: { content: "Preskočené (prázdne alebo chybné)" },
      remaining: { content: "Zostáva na ďalší import" },
    },
    folderName: "Importované z {{source}}",
    untitled: "Importovaný chat",
    placeholders: {
      image: "[Obrázok nebol importovaný]",
      attachment: "[Príloha nebola importovaná: {{name}}]",
      attachmentUnnamed: "[Príloha nebola importovaná]",
      truncated: "[Správa skrátená pri importe]",
    },
    uploading: "Nahráva sa súbor… {{percent}} %",
    result: {
      skippedNames: "Preskočené chaty",
      unnamed: "Chat {{position}} bez názvu",
      imported: "Importované z {{source}}: {{count}}. Sú už tvoje.",
      nothingNew: "Nič nové. Všetko z tohto súboru {{source}} už tu je.",
      stats:
        "Importované správy: {{messages}}. Konverzácie, ktoré už existovali: {{duplicates}}. Preskočené konverzácie: {{failed}}.",
      remaining:
        "Zostáva konverzácií: {{remaining}}. Nahraj ten istý súbor znova a importuj zvyšok.",
      openFolder: "Otvoriť importované chaty",
      importAnother: "Importovať ďalší súbor",
    },
    backButton: { label: "Späť" },
    submitButton: {
      label: "Importovať",
      loadingText: "Importuje sa...",
    },
    success: {
      title: "Import hotový",
      description: "Tvoja história chatov je v súkromnom priečinku",
    },
    errors: {
      invalidZip:
        "ZIP sa nepodarilo otvoriť. Stiahni si export znova alebo vyber conversations.json.",
      missingConversations:
        "V súbore ZIP chýba conversations.json. Vyber export z ChatGPT alebo Claude.",
      validation: {
        title: "Neplatný súbor",
        description: "Skontroluj súbor a skús to znova",
      },
      tooLarge: "Súbor alebo rozbalené chaty presahujú {{limit}} MiB.",
      zip: "To je ZIP archív. Rozbaľ ho a nahraj conversations.json.",
      invalidJson: "Tento súbor nie je platný JSON. Nahraj conversations.json.",
      unknownFormat:
        "Nenašli sa žiadne konverzácie z ChatGPT ani Claude. Nahraj conversations.json z exportu.",
      network: {
        title: "Chyba siete",
        description: "Server je nedostupný. Skús to znova.",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Prihlás sa a importuj svoju históriu chatov",
      },
      forbidden: {
        title: "Zakázané",
        description: "Sem nemôžeš importovať chaty",
      },
      notFound: {
        title: "Nenájdené",
        description: "Cieľ importu sa nenašiel",
      },
      server: {
        title: "Import zlyhal",
        description: "Tvoje chaty sa nepodarilo importovať. Skús to neskôr.",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Nastala neočakávaná chyba",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máš neuložené zmeny",
      },
      conflict: {
        title: "Import prebieha",
        description: "Pre tvoj účet už prebieha import. Počkaj, kým skončí.",
      },
    },
  },
};
