import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    status: "Stav systému",
  },
  enums: {
    component: {
      platform: "Web a API",
      database: "Databáza",
      aiChat: "AI chat",
    },
    state: {
      operational: "V prevádzke",
      degraded: "Obmedzená prevádzka",
      down: "Výpadok",
      maintenance: "Údržba",
      noData: "Bez údajov",
    },
    impact: {
      minor: "Menší",
      major: "Závažný",
      maintenance: "Údržba",
    },
    incidentState: {
      scheduled: "Naplánované",
      investigating: "Preverujeme",
      identified: "Príčina nájdená",
      monitoring: "Sledujeme",
      resolved: "Vyriešené",
    },
  },
  get: {
    title: "Stav systému",
    titleShort: "Stav",
    description:
      "Funguje všetko? Aktuálny stav webu, databázy a AI chatu, dostupnosť za 90 dní a každý incident s priebehom.",
    success: "Stav načítaný",
  },
  page: {
    metaTitle: "Stav systému",
    metaDescription:
      "Aktuálny stav webu, databázy a AI chatu, dostupnosť za posledných 90 dní a každý incident s priebehom.",
  },
  fields: {
    overall: "Celkovo",
    checkedAt: "Posledná kontrola",
    components: "Časti",
    incidents: "Incidenty",
  },
  probe: {
    title: "Spustiť kontrolu stavu",
    titleShort: "Kontrola stavu",
    description:
      "Raz skontroluje web, databázu a AI chat a uloží výsledok pre stránku stavu. Inak beží sama každých 5 minút.",
    dryRun: "Skúšobný beh",
    dryRunHint: "Iba skontrolovať, nič neukladať.",
    checks: "Kontroly",
    aiTurns: "Odpovede AI (30 min)",
    aiFailures: "Neúspešné odpovede AI (30 min)",
    pruned: "Zmazané staré kontroly",
    saved: "Uložené",
    submit: "Skontrolovať teraz",
    success: "Kontrola dokončená",
    taskDescription:
      "Každých 5 minút: skontroluje web, databázu a AI chat pre stránku stavu.",
  },
  incidentCreate: {
    title: "Nahlásiť incident",
    titleShort: "Nový incident",
    description:
      "Upozornite používateľov na výpadok, spomalenie alebo plánovanú údržbu. Hneď sa zobrazí na stránke stavu, vaša správa bude prvou aktualizáciou.",
    submit: "Zverejniť incident",
    success: "Incident zverejnený",
  },
  incidentUpdate: {
    title: "Aktualizovať incident",
    titleShort: "Aktualizácia",
    description:
      "Pridá krok do priebehu incidentu. „Vyriešené“ ho uzavrie, každý iný stav ho znova otvorí.",
    submit: "Zverejniť aktualizáciu",
    success: "Aktualizácia zverejnená",
  },
  incident: {
    id: "Incident",
    title: "Nadpis",
    titleHint: "Čo používatelia pocítia, v pár slovách.",
    impact: "Dopad",
    impactHint:
      "Menší: pomalšie alebo čiastočne nefunkčné. Závažný: nedá sa používať. Údržba: plánované práce.",
    components: "Týka sa",
    componentsHint: "Ktoré časti služby sú zasiahnuté.",
    componentsKeepHint: "Nechajte prázdne a zostane súčasný zoznam.",
    state: "Stav",
    stateHint: "Kde je práca.",
    message: "Správa",
    messageHint: "Čo sa stalo a čo môžu používatelia urobiť. Verejné.",
    startsAt: "Začiatok",
    startsAtHint:
      "Prázdne znamená teraz. Údržba v budúcnosti sa uloží ako naplánovaná.",
  },
  widget: {
    loading: "Načítava sa stav…",
    latency: "{{ms}} ms",
    yes: "Áno",
    no: "Nie",
    overall: {
      operational: "Všetko funguje",
      degraded: "Niektoré služby sú pomalé alebo čiastočne nedostupné",
      down: "Prebieha výpadok",
      maintenance: "Prebieha údržba",
    },
    checkedAt: "Posledná kontrola {{time}}",
    noProbeYet: "Automatická kontrola ešte neprebehla.",
    openIncidents: "Aktuálne incidenty",
    components: "Časti",
    postIncident: "Nahlásiť incident",
    addUpdate: "Pridať aktualizáciu",
    uptime: "Dostupnosť {{percent}} %",
    noUptime: "Zatiaľ bez údajov o dostupnosti",
    historyLabel: "Denný stav za posledných {{days}} dní",
    daysAgo: "pred {{days}} dňami",
    today: "Dnes",
    pastIncidents: "Predchádzajúce incidenty (30 dní)",
    noIncidents: "Za posledných 30 dní žiadne incidenty.",
    since: "od {{from}}",
    lasted: "{{from}} až {{to}}",
  },
  errors: {
    validation: {
      title: "Skontrolujte údaje",
      description: "Niektoré polia chýbajú alebo sú neplatné.",
    },
    network: {
      title: "Problém s pripojením",
      description: "Požiadavka sa nedostala na server. Skúste to znova.",
    },
    unauthorized: {
      title: "Potrebné prihlásenie",
      description: "Prihláste sa, ak chcete meniť stránku stavu.",
    },
    forbidden: {
      title: "Nepovolené",
      description: "Incidenty a kontrolu môžu spúšťať iba administrátori.",
    },
    notFound: {
      title: "Incident sa nenašiel",
      description: "Taký incident neexistuje.",
    },
    server: {
      title: "Stav nie je dostupný",
      description: "Stav sa nepodarilo načítať ani uložiť. Skúste to znova.",
    },
    unknown: {
      title: "Niečo sa pokazilo",
      description: "Nastala neočakávaná chyba. Skúste to znova.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv zmeny uložte alebo zahoďte.",
    },
    conflict: {
      title: "Medzitým zmenené",
      description:
        "Niekto iný tento incident zmenil. Obnovte stránku a skúste znova.",
    },
  },
};
