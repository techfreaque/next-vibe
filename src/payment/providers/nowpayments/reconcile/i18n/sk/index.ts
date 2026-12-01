import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Zosúladiť NOWPayments",
    titleShort: "Zosúladiť krypto",
    description:
      "Znovu načíta nevyrovnané krypto platby z NOWPayments a dokončí ich rovnakou cestou ako podpísané IPN.",
    tag: "Platby",
    container: {
      title: "Zosúladiť NOWPayments",
      description: "Objednávky s uloženým ID platby sa overujú v NOWPayments",
    },
    fields: {
      lookbackDays: {
        label: "Spätne (dni)",
        description: "Iba objednávky z posledných dní",
      },
      limit: {
        label: "Max. objednávok",
        description: "Horný limit platieb načítaných za jeden beh",
      },
      dryRun: {
        label: "Skúška",
        description: "Iba spočítať, nič nemeniť",
      },
    },
    response: {
      checkedCount: "Overené objednávky",
      updatedCount: "Aktualizované objednávky",
      failedCount: "Neúspešné dopyty",
      dryRun: "Skúška",
    },
    errors: {
      unauthorized: {
        title: "Neautorizované",
        description: "Prihláste sa ako administrátor",
      },
      forbidden: {
        title: "Zakázané",
        description: "Platby môžu zosúlaďovať iba administrátori",
      },
      server: {
        title: "Chyba servera",
        description: "Platby NOWPayments sa nepodarilo zosúladiť",
      },
      unknown: { title: "Neznáma chyba", description: "Niečo sa pokazilo" },
      validation: {
        title: "Neplatný vstup",
        description: "Skontrolujte hodnoty dní a limitu",
      },
    },
    success: {
      title: "Platby zosúladené",
      description: "Nevyrovnané krypto objednávky boli overené v NOWPayments",
    },
  },
  task: {
    name: "Zosúladiť NOWPayments",
    description:
      "Každú hodinu: nevyrovnané krypto objednávky s uloženým ID platby sa znovu načítajú z NOWPayments",
  },
};
