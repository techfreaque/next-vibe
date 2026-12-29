import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Zosúladiť predplatné",
    titleShort: "Zosúladiť plány",
    description:
      "Znova načítať od poskytovateľa predplatné Stripe a Whop, ktoré zostalo aktívne po dátume skončenia, a použiť odpoveď rovnakou cestou ako webhook. Zastaví aj plány, ktoré sme ukončili a poskytovateľ ich stále obnovuje.",
    tag: "Platby",
    container: {
      title: "Zosúladiť predplatné",
      description:
        "Plány po dátume zrušenia alebo konci obdobia sa overujú u poskytovateľa",
    },
    fields: {
      graceHours: {
        label: "Odklad (hodiny)",
        description: "Iba plány oneskorené aspoň o tento čas",
      },
      limit: {
        label: "Max. plánov",
        description: "Horná hranica plánov na jeden beh",
      },
      dryRun: {
        label: "Skúška",
        description: "Iba zistiť a spočítať, nič nemeniť",
      },
    },
    response: {
      checkedCount: "Skontrolované plány",
      endedCount: "Ukončené plány",
      updatedCount: "Aktualizované plány",
      failedCount: "Neúspešné dopyty",
      dryRun: "Skúška",
    },
    errors: {
      unauthorized: {
        title: "Neoprávnený prístup",
        description: "Na spustenie sa prihláste ako administrátor",
      },
      forbidden: {
        title: "Zakázané",
        description: "Predplatné môžu zosúladiť iba administrátori",
      },
      server: {
        title: "Chyba servera",
        description: "Predplatné sa nepodarilo zosúladiť",
      },
      unknown: { title: "Neznáma chyba", description: "Niečo sa pokazilo" },
      validation: {
        title: "Neplatný vstup",
        description: "Skontrolujte hodnoty hodín a limitu",
      },
    },
    success: {
      title: "Predplatné zosúladené",
      description: "Oneskorené plány boli overené v Stripe a Whop",
    },
  },
  task: {
    name: "Zosúladiť predplatné",
    description:
      "Každú hodinu: znova načíta plány Stripe a Whop aktívne po dátume skončenia a zastaví ukončené plány, ktoré sa stále obnovujú",
  },
};
