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
      "Importuje tvoju históriu z ChatGPT alebo Claude zo súboru exportu (conversations.json). Každá konverzácia sa stane súkromným vláknom v jednom priečinku, s pôvodnými časmi. Opätovný import toho istého súboru preskočí, čo už existuje. Zadarmo, bez volaní AI.",
    intro:
      "Prines si históriu z ChatGPT a Claude. A pokračuj v rozhovore bez cenzúry.",
    supported:
      "Nahraj conversations.json zo svojho exportu. ZIP súbory sa nečítajú: najprv rozbaľ.",
    howTo: {
      title: "Ako získať export",
      chatgpt:
        "ChatGPT: Nastavenia, Ovládanie údajov, Exportovať údaje. Otvor odkaz z e-mailu, rozbaľ, vyber conversations.json.",
      claude:
        "Claude: Nastavenia, Súkromie, Exportovať údaje. Otvor odkaz z e-mailu, rozbaľ, vyber conversations.json.",
      privacy:
        "Všetko skončí v tvojom súkromnom priečinku. Obrázky a súbory sa zobrazia ako krátka poznámka, nič sa nesťahuje.",
    },
    conversations: {
      label: "Súbor exportu (conversations.json)",
      description:
        "conversations.json z ChatGPT alebo Claude. Formát rozpoznáme automaticky. Do 50 MB.",
      validation: {
        required: "Vyber svoj súbor conversations.json",
        tooLarge: "Súbor je príliš veľký. Limit je 50 MB.",
      },
    },
    picker: {
      prompt: "Presuň sem conversations.json alebo vyber súbor",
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
    result: {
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
      validation: {
        title: "Neplatný súbor",
        description: "Skontroluj súbor a skús to znova",
      },
      tooLarge: "Súbor je príliš veľký. Limit je 50 MB.",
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
