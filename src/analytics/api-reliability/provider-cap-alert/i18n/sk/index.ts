import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  cases: {
    empty: {
      subject: "{{provider}} odmieta naše požiadavky: minutý kredit",
      summary:
        "{{provider}} odmieta naše požiadavky, lebo sa nám tam minul kredit. Tento zostatok si sami prečítať nevieme.",
    },
    outage: {
      subject: "{{model}} cez {{provider}} neodpovedá",
      summary:
        "Zlyhané požiadavky: {{count}} ({{hours}}), ani jedna neprešla. {{others}}",
    },
    near: {
      subject: "{{provider}}: minutých {{percent}} denného limitu",
      summary:
        "Dnes sa minulo {{spent}} z {{cap}}. Po dosiahnutí limitu {{provider}} odmietne všetko do polnoci UTC.",
    },
    cap: {
      subject: "{{provider}} dosiahol denný limit",
      summary:
        "{{provider}} odmieta naše požiadavky do polnoci UTC, lebo náš kľúč dosiahol denný limit. Dnes minuté: {{spent}}.",
    },
  },
  others: {
    some: "Majú ho aj iní poskytovatelia: {{names}}.",
    none: "Nemá ho žiadny iný poskytovateľ, takže ho nikto nemôže použiť.",
  },
  cause: {
    empty: "Sám {{provider}} hlási, že náš kredit na požiadavku nestačí.",
    concurrency: "{{provider}} neprijíma viac požiadaviek naraz (429).",
    context: "Požiadavky sú dlhšie, než {{provider}} dovoľuje (400).",
    worker: "{{provider}} naň nemá voľný stroj (546).",
    stream: "{{provider}} prerušuje odpovede.",
    http: "{{provider}} odpovedá chybou {{status}}.",
    cap: "Limit je nastavený v našom účte u {{provider}}, nie v aplikácii.",
  },
  ifNothing: {
    empty: "Modely, ktoré má iba {{provider}}, budú ďalej zlyhávať.",
    some: "Každá požiadavka najprv stratí čas u {{provider}}.",
    none: "Kto si vyberie {{model}}, dostane chybu.",
    cap: "Modely, ktoré má len {{provider}}, nefungujú do polnoci UTC.",
  },
  steps: {
    topUp: {
      title: "Dobiť {{provider}}",
      effect: "Modely začnú znova odpovedať pár minút po platbe.",
    },
    errors: {
      title: "Prečítaj chybové hlásenia",
      effect: "Ukáže chyby tohto modelu. Nič nemení.",
      link: "Otvoriť chyby",
    },
    provider: {
      title: "Skontroluj náš účet u {{provider}}",
      effect: "Hľadaj výpadok, limit alebo nový názov modelu.",
      link: "Otvoriť {{provider}}",
    },
    off: {
      title: "Vypni model u {{provider}}",
      effect: "Vypni túto cestu v zozname modelov a vydaj verziu.",
      undo: "Cestu znova zapni.",
    },
    raise: {
      title: "Zvýš alebo zruš denný limit",
      effect:
        "Nastav to v našom účte u {{provider}}. Modely hneď znova odpovedajú.",
    },
  },
  figures: {
    failed: "Zlyhané požiadavky",
    spent: "Dnes minuté",
    cap: "Denný limit",
    route: "Cesta",
  },
  over: {
    empty:
      "{{provider}} neodmietol pre chýbajúci kredit žiadnu požiadavku za {{hours}}.",
    unused:
      "Za {{hours}} nešlo cez {{provider}} na {{model}} nič, takže nevieme, či už odpovedá.",
    subject: "Vyriešené: {{subject}}",
    outage: "{{model}} znova odpovedá cez {{provider}}.",
    cap: "Od polnoci UTC sa limit počíta od nuly.",
  },
};
