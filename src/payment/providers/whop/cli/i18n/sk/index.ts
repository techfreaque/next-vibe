import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Počúvanie udalostí testovacieho prostredia Whop",
  titleShort: "Počúvanie udalostí testovacieho prostredia Whop",
  description:
    "Preposiela udalosti z testovacieho prostredia Whop do lokálneho webhooku.",
  tags: {
    whop: "Whop",
    cli: "CLI",
    webhook: "Webhook",
  },
  form: {
    fields: {
      checkouts: {
        label: "Identifikátory objednávok",
        description:
          "Obnovte iba zadané objednávky. Identifikátory oddeľte čiarkami.",
      },
      command: {
        label: "Príkaz",
      },
      events: {
        label: "Typy udalostí",
        description: "Voliteľný zoznam udalostí Whop oddelených čiarkami.",
      },
      port: {
        label: "Lokálny port",
        description: "Port vývojového servera.",
      },
    },
  },
  errors: {
    validation: {
      title: "Neplatné možnosti",
      description: "Zadajte podporované typy udalostí Whop oddelené čiarkami.",
    },
    network: {
      title: "Pripojenie zlyhalo",
      description:
        "Nepodarilo sa načítať údaje z testovacieho prostredia Whop (HTTP {{status}}).",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description:
        "Použite vývojový server a prístupové údaje do testovacieho prostredia Whop.",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description:
        "Použite vývojový server a prístupové údaje do testovacieho prostredia Whop.",
    },
    notFound: {
      title: "Počúvanie nie je dostupné",
      description:
        "Nastavte WHOP_SANDBOX_API_KEY a WHOP_SANDBOX_WEBHOOK_SECRET.",
    },
    serverError: {
      title: "Počúvanie zlyhalo",
      description: "Lokálny stav počúvania Whop sa nepodarilo aktualizovať.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Lokálny stav počúvania Whop sa nepodarilo aktualizovať.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Počúvanie skončilo",
    },
    conflict: {
      title: "Počúvanie už prebieha",
      description: "Na porte {{port}} už beží počúvanie Whop.",
    },
    sandboxOnly:
      "Použite vývojový server a prístupové údaje do testovacieho prostredia Whop.",
    credentials: "Nastavte WHOP_SANDBOX_API_KEY a WHOP_SANDBOX_WEBHOOK_SECRET.",
    events: "Zadajte podporované typy udalostí Whop oddelené čiarkami.",
    running: "Na porte {{port}} už beží počúvanie Whop.",
    state: "Lokálny stav počúvania Whop sa nepodarilo aktualizovať.",
    account:
      "Nepodarilo sa načítať účet testovacieho prostredia Whop (HTTP {{status}}).",
    poll: "Nepodarilo sa načítať údaje z testovacieho prostredia Whop (HTTP {{status}}).",
  },
  success: {
    title: "Počúvanie skončilo",
    description: "Počúvanie testovacieho prostredia Whop zastavené.",
  },
  status: {
    filtered:
      "Počúvanie vybraných objednávok testovacieho prostredia Whop na porte {{port}}.",
    conflict:
      "Pred obnovením treba skontrolovať viacero zaplatených objednávok z testovacieho prostredia: {{checkouts}}.",
    started: "Počúvanie testovacieho prostredia Whop na porte {{port}}.",
    snapshots:
      "Počúvanie testovacieho prostredia Whop na porte {{port}} cez platby a členstvá (registrácia alebo čítanie webhooku: HTTP {{status}}).",
    stopped: "Počúvanie testovacieho prostredia Whop zastavené.",
    missingBody:
      "Doručenie Whop nemá čitateľné telo. Kontrolujú sa platby a členstvá.",
    event: "{{event}} {{id}} → HTTP {{status}}",
    unreachable: "{{event}} {{id}} → bez potvrdenia lokálneho webhooku",
  },
};
