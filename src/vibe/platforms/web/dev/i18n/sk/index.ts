import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Správa serverov",
  enum: {
    framework: {
      next: "Next.js",
      tanstack: "TanStack/Vite",
    },
  },
  post: {
    title: "Vývoj",
    titleShort: "Vývojový server",
    description:
      "Spustí vývojový server. Každý priečinok má pre každý web jeden server Atlas a jeden Hermes: nový štart ho nahradí. Predvolený port je 3000 pre Atlas a 3002 pre Hermes. Ak ho používa iná inštancia alebo program, je o 10 vyšší: 3010, 3020.",
    form: {
      title: "Nastavenia vývojového servera",
      description: "Nastaviť parametre vývojového servera",
    },
    response: {
      title: "Odpoveď",
      description: "Výsledok spustenia vývojového servera",
    },
    fields: {
      debug: {
        title: "Ladiaci režim",
        description: "Zapnúť ladiaci režim s podrobným výstupom",
      },
      skipDbSetup: {
        title: "Preskočiť nastavenie databázy",
        description:
          "Preskočí nastavenie databázy a neotvorí pripojenia k inštanciám",
      },
      skipNextCommand: {
        title: "Preskočiť príkaz Next.js",
        description: "Preskočiť spustenie vývojového servera Next.js",
      },
      skipDbReset: {
        title: "Preskočiť reset databázy",
        description: "Preskočiť obnovenie databázy do východiskového stavu",
      },

      port: {
        title: "Port",
        description:
          "Port pre tento štart. Ak je obsadený, server použije port o 10 vyšší.",
      },
      skipGeneratorWatcher: {
        title: "Nespúšťať sledovanie zmien pre generátor",
        description:
          "Preskočiť sledovanie zmien pre automatické generovanie kódu",
      },
      watch: {
        title: "Sledovať zdrojové súbory",
        description:
          "Znovu načíta zmenené zdrojové súbory. Nastavte false pre inštanciu, ktorá obsluhuje nástroje zo stromu, ktorý upravujú iní agenti; zmeny kódu sa prejavia až po reštarte.",
      },
      generatorWatcherInterval: {
        title: "Interval generátora",
        description: "Interval kontroly zmien pre generátor v milisekundách",
      },
      skipTaskRunner: {
        title: "Nespúšťať spúšťač úloh",
        description:
          "Bez naplánovaných úloh (pripojenia k inštanciám sa aj tak otvoria: skipDbSetup)",
      },
      skipMigrations: {
        title: "Preskočiť migrácie",
        description: "Preskočiť migrácie databázy",
      },
      skipMigrationGeneration: {
        title: "Preskočiť generovanie migrácií",
        description: "Preskočiť automatické generovanie migrácií",
      },
      skipSeeding: {
        title: "Preskočiť vloženie počiatočných dát",
        description: "Preskočiť vloženie počiatočných dát do databázy",
      },
      framework: {
        title: "Rámec",
        description: "Frontendový framework a nástroj na zostavenie balíka",
      },
      profile: {
        title: "Profil",
        description:
          "Zapne profilovanie nastavením NEXT_TURBOPACK_TRACING=1 (trasovanie v .next/dev/trace-turbopack) a NEXT_CPU_PROF=1 (pri ukončení zapíše .cpuprofile).",
      },
      success: {
        title: "Úspech",
      },
      output: {
        title: "Výstup",
      },
      duration: {
        title: "Trvanie",
      },
      serverUrl: {
        title: "Adresa URL servera",
      },
      databaseStatus: {
        title: "Stav databázy",
      },
      processes: {
        title: "Procesy",
      },
      errors: {
        title: "Chyby",
      },
    },
    errors: {
      unauthorized: {
        title: "Bez oprávnenia",
        description: "Vyžaduje sa prihlásenie",
      },
      validation: {
        title: "Chyba overenia údajov",
        description: "Neplatné parametre požiadavky",
      },
      server: {
        title: "Chyba servera",
        description: "Nastala interná chyba servera",
      },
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
        description: "Prístup zakázaný",
      },
      notFound: {
        title: "Nenájdené",
        description: "Zdroj sa nenašiel.",
      },
      conflict: {
        title: "Konflikt",
        description: "Nastal konflikt údajov",
      },
    },
    success: {
      title: "Úspech",
      description: "Operácia úspešne dokončená",
    },
  },
};
