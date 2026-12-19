import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  cleanup: {
    tag: "Údržba",
    post: {
      title: "Čistenie zámkov idempotencie",
      titleShort: "Čistenie zámkov",
      description:
        "Maže zámky idempotencie staršie ako 24 hodín, po malých dávkach",
      container: {
        title: "Výsledok čistenia",
        description: "Expirované zámky zmazané v tomto behu",
      },
      response: {
        deleted: "Zmazané zámky",
        batches: "Dávky",
        retentionHours: "Uchovanie (hodiny)",
      },
      success: {
        title: "Zámky vyčistené",
        description: "Expirované zámky idempotencie boli zmazané",
      },
    },
    errors: {
      server: {
        title: "Čistenie zlyhalo",
        description:
          "Expirované zámky idempotencie sa nepodarilo zmazať. Ďalší beh to skúsi znova.",
      },
    },
    name: "Čistenie zámkov idempotencie",
    description: "Hodinové mazanie expirovaných zámkov idempotencie",
  },
};
