// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/sk";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widget: {
    selectEndpoint: "Vybrať koncový bod…",
    searchEndpoints: "Hľadať koncové body…",
    value: "{{value}}",
    selectEndpointHint: "Vyber koncový bod a nastav jeho parametre.",
    resolvingEndpoint: "Vyhľadáva sa koncový bod…",
    preCallsDescription:
      "Volania nástrojov pred odoslaním zadania. Výsledky sa pridajú do kontextu.",
    addPreCall: "Pridať predbežné volanie",
    preCalls: "Predbežné volania",
    instructions: "Pokyny",
    instructionsTooltip: "Vlastné systémové pokyny",
    preCallsTooltip: "Predbežné volania nástrojov",
    more: "Viac",
    moreTooltip: "Pokročilé možnosti",
    ownPlan: "Vlastné predplatné",
    ownPlanTooltip:
      "Spustiť na vlastnom predplatnom Claude, ChatGPT alebo Gemini",
    emptyState: {
      title: "Vyber zručnosť alebo obľúbenú položku",
      description:
        "Vyber zručnosť alebo načítaj uloženú obľúbenú položku. Model sa určí automaticky.",
    },
    noResponse: "Žiadna odpoveď",
    steps: "Kroky: {{steps}}",
    notSaved: "Neuložené: {{path}}. {{reason}}",
    cli: {
      submitting: "…",
      promptPrefix: "› ",
      skillPrefix: "zručnosť ",
      promptHint: "Enter: odoslať · Esc: ukončiť · Tab: prejsť na ďalšie pole",
      promptPlaceholder: "Zadaj pokyn…",
      skillLabel: "zručnosť: {{skill}}",
    },
  },
  answered: "Odpovedané",
  noFinalAnswer: "Bez konečnej odpovede",
  stoppedByProvider: "Zastavené poskytovateľom",
  idle: "Nečinný",
  running: "Prebieha",
  completed: "Dokončené",
  interrupted: "Prerušené",
  failed: "Zlyhalo",
  start: "Spustenie",
  message: "Správa",
  tool: "Činnosť nástroja",
  category: "Agent",
  tags: {
    tasks: "Úlohy",
  },
  agent: {
    name: {
      label: "Názov agenta",
      description:
        "Voliteľný trvalý názov agenta (1 až 40 písmen, číslic, pomlčiek alebo podčiarkovníkov). Rovnaký názov nadviaže na konverzáciu.",
    },
    title: "Názov",
    status: "Stav",
    cwd: "Pracovný priečinok",
    threadId: "ID konverzácie",
    model: "Model",
    errors: {
      validation: {
        title: "Neplatné údaje",
        description: "Skontroluj názov, úlohu a možnosti.",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Prihlás sa, aby si mohol pracovať so svojimi agentmi.",
      },
      internal: {
        title: "Spustenie zlyhalo",
        description: "Agent sa nespustil alebo nečakane skončil.",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Títo agenti patria niekomu inému.",
      },
      notFound: {
        title: "Nenašlo sa",
        description:
          "Agent, súbor so zadaním alebo pracovný priečinok sa nenašiel.",
      },
      network: {
        title: "Chyba siete",
        description: "Model alebo jeho poskytovateľ je teraz nedostupný.",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Počas vykonávania nastala neočakávaná chyba.",
      },
      unsaved: {
        title: "Neuložené zmeny",
        description: "Neuložené zmeny sú v konflikte s touto operáciou.",
      },
      conflict: {
        title: "Konflikt",
        description: "Agent ešte beží alebo nepotvrdil poslednú požiadavku.",
      },
      confined:
        "Tento beh pracuje v {{folder}}. Agent, ktorého spustí, dostane rovnaký priečinok a prístup alebo menší. Uvádzaj len cesty v ňom, bez širšieho sandboxu a bez terminálu.",
      busy: "{{name}} ešte beží. Napíš mu cez agent-say, zastav ho alebo použi iný názov.",
      missing:
        "Na tejto inštancii neexistuje agent s názvom {{name}}. Názov platí len na inštancii, ktorá agenta spustila.",
      missingSimilar:
        "Na tejto inštancii neexistuje agent s názvom {{name}}. Podobné názvy tu: {{names}}.",
      outOfPublicReach:
        "{{name}} nie je agent, ktorého spustil tento chat. Jeho odpovede môžu čítať aj iní, preto dosiahne len na vlastných agentov.",
      outOfReach:
        "{{name}} nie je agent, ktorého spustil tento beh. Beh, ktorý pracuje v {{folder}}, dosiahne len na vlastných agentov, a to len na tých s rovnakým priečinkom a prístupom alebo menším.",
      stopPending: "{{name}} ešte nepotvrdil zastavenie. Zastav ho znova.",
      message:
        "Napíš správu alebo uveď súbor, nie oboje. Správa má najviac 16 384 znakov.",
    },
  },
  say: {
    title: "Napísať bežiacemu agentovi",
    titleShort: "Napísať agentovi",
    description:
      "Napíš jednému zo svojich agentov podľa mena alebo ID konverzácie. Bežiaci agent si správu prečíta po aktuálnom volaní nástroja a hneď sa ňou riadi. Ak nebeží, správa sa uloží a prečíta si ju, keď ho znova spustíš cez ai-run.",
    notRunning:
      "{{name}} práve nebeží. Tvoja správa je uložená v jeho čete. Spusti ho cez ai-run, aby si ju prečítal a odpovedal.",
    success: {
      title: "Správa doručená",
      description: "Bežiaci agent už správu má.",
    },
    fields: {
      message: {
        label: "Správa",
        description: "Pokyn na vloženie do prebiehajúceho ťahu.",
      },
      messageFile: {
        label: "Súbor so správou",
        description:
          "Cesta k súboru so správou vzhľadom na aktuálny pracovný priečinok.",
      },
      queued: {
        label: "Čaká na ďalší krok alebo spustenie agenta",
      },
      hint: {
        label: "Poznámka",
      },
      delivered: {
        label: "Doručené",
      },
    },
  },
  stop: {
    title: "Zastaviť agenta",
    titleShort: "Zastaviť agenta",
    description:
      "Zastavte kolo bežiaceho agenta aj všetky príkazy, ktoré práve vykonáva. Pod rovnakým menom môžete pokračovať.",
    success: {
      title: "Agent zastavený",
      description: "Kolo aj jeho príkazy sa skončili.",
    },
    fields: {
      interrupted: {
        label: "Zastavené",
      },
      noInterrupt: {
        label: "Žiadny aktívny ťah",
      },
    },
  },
  list: {
    title: "AI agenti",
    titleShort: "AI agenti",
    description:
      "Zobraz aktívnych a uložených agentov. Príkaz --name=<name> --lines=0 vráti poslednú záverečnú odpoveď bez denníka.",
    success: {
      title: "Zoznam agentov je pripravený",
      description: "Bežiaci a uložení agenti sú načítaní.",
    },
    fields: {
      agents: {
        label: "Agenti",
      },
      noAgents: {
        label: "Zatiaľ žiadni pomenovaní agenti.",
      },
      lines: {
        label: "Riadky záznamu",
        description:
          "Zadaj 0 spolu s názvom agenta a dostaneš poslednú záverečnú odpoveď bez denníka.",
      },
      tail: {
        label: "Posledné riadky záznamu",
      },
      emptyTail: {
        label: "Záznam je prázdny.",
      },
      lastMessage: {
        label: "Posledná odpoveď",
      },
      lastError: {
        label: "Posledná chyba",
      },
      startedAt: {
        label: "Začiatok",
      },
      finishedAt: {
        label: "Koniec",
      },
    },
  },
  follow: {
    title: "Sledovať agentov",
    description:
      "Terminál priebežne vypisuje udalosti po riadkoch JSON. V každom rozhraní môžeš pokračovať od zadaného kurzora.",
    since: "Po kurzore",
    sinceDescription:
      "Na pokračovanie použi posledný vrátený kurzor. Hodnota 0 načíta udalosti od začiatku.",
    before: "Pred kurzorom",
    beforeDescription:
      "Načíta udalosti pred týmto kurzorom. Hodnota „end“ načíta najnovšie.",
    earlierCursor: "Kurzor starších udalostí",
    showEarlier: "Zobraziť skoršie",
    noEvents: "Zatiaľ žiadne udalosti.",
    poll: "Načítať jednu stranu",
    pollDescription:
      "Vráti jednu stranu a ďalší kurzor, potom sa príkaz ukončí.",
    events: "Udalosti",
    cursor: "Kurzor",
    nextCursor: "Ďalší kurzor",
    more: "K dispozícii sú ďalšie udalosti",
    at: "Čas",
    type: "Udalosť",
    text: "Správa alebo činnosť nástroja",
    readFailed: "Čety agentov sa nepodarilo prečítať.",
  },
  models: { names: modelTranslations.names },
};
