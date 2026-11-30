import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Údržba",
  },
  post: {
    title: "Čistenie neaktívnych leadov",
    titleShort: "Čistenie leadov",
    description:
      "Vymaže údaje návštevníkov (IP, user agent, zariadenie) aj s ich reláciami, keď boli 12 mesiacov neaktívni a nikdy nemali účet. Odberatelia newslettera, platené kredity, kontakty v CRM a zverejnený obsah zostávajú vždy.",
    container: {
      title: "Čistenie neaktívnych leadov",
      description: "Náhľad plánovaného čistenia",
    },
    fields: {
      batchSize: {
        label: "Max. vymazaní",
        description:
          "Horný limit vymazaných leadov za jeden beh. Zvyšok počká na ďalší.",
      },
      dryRun: {
        label: "Skúšobný beh",
        description: "Iba spočíta vhodné leady, nič nevymaže",
      },
    },
    response: {
      cutoff: "Hraničný dátum",
      leadsScanned: "Skontrolované leady",
      eligibleLeads: "Leady na vymazanie",
      leadsDeleted: "Vymazané leady",
      sessionsDeleted: "Vymazané relácie",
      relatedRowsDeleted: "Vymazané súvisiace záznamy",
      skippedAccountLinked: "Ponechané: prepojené s účtom",
      skippedNotGuest: "Ponechané: nie je bežný záznam návštevníka",
      skippedNewsletter: "Ponechané: odberateľ newslettera",
      skippedPaidCredits: "Ponechané: platené kredity",
      skippedCrm: "Ponechané: kontakt v CRM",
      skippedPublished: "Ponechané: zverejnený obsah",
      skippedRecentActivity: "Ponechané: aktívne za posledných 12 mesiacov",
      skippedComponentTooLarge: "Ponechané: príliš veľká skupina leadov",
      skippedChanged: "Ponechané: zmenené počas behu",
      deferred: "Odložené na ďalší beh",
      failed: "Neúspešné",
      scanComplete: "Kontrola dokončená",
      executionTimeMs: "Čas behu (ms)",
    },
    success: {
      title: "Čistenie dokončené",
      description: "Kontrola leadov dokončená",
    },
  },
  errors: {
    scheduledOnly: "Leady môže mazať iba plánovaná úloha v produkcii.",
    failed: "Čistenie leadov zlyhalo: {{error}}",
    server: {
      title: "Chyba čistenia",
      description: "Čistenie leadov zlyhalo",
    },
  },
  task: {
    name: "Čistenie neaktívnych leadov",
    description:
      "Denné mazanie návštevníkov neaktívnych 12 mesiacov, ktorí si nikdy nezaložili účet",
  },
};
