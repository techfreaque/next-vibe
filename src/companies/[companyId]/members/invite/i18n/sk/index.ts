import { translations as companyTranslations } from "@/companies/i18n/sk";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    companyType: companyTranslations.enums.companyType,
    companyMemberRole: companyTranslations.enums.companyMemberRole,
  },
  tags: {
    companies: "Firmy",
    members: "Členovia",
    invite: "Pozvať",
  },
  post: {
    title: "Udeliť prístup",
    titleShort: "Udeliť prístup",
    description:
      "Zadaj e-mail, ktorým sa daná osoba prihlasuje. Ešte nemá účet? Po odoslaní dostaneš odkaz na registráciu a pošleš jej ho. My žiadny e-mail neposielame.",
    companyId: {
      label: "ID firmy",
      description: "Firma, do ktorej chcete používateľa pozvať",
    },
    email: {
      required: "Zadajte e-mail tejto osoby, napríklad name@example.com.",
      label: "E-mail používateľa",
      description: "E-mail registrovaného používateľa, ktorého chcete pozvať",
      placeholder: "colleague@company.com",
    },
    role: {
      label: "Rola",
      description: "Rola, ktorú chcete prideliť novému členovi",
      placeholder: "Vyberte rolu",
    },
    errors: {
      validation: {
        title: "Neplatné údaje",
        description: "Skontrolujte e-mail a skúste to znova",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Na pozývanie členov sa prihláste",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Členov môže pozývať iba správca alebo vlastník",
      },
      conflict: {
        title: "Používateľ už je členom",
        description:
          "Táto adresa už má prístup. Vyhľadaj ju v zozname tímu a uprav jej oprávnenia.",
      },
      server: {
        title: "Chyba servera",
        description: "Niečo sa pokazilo. Skúste znova.",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Nastala neočakávaná chyba",
      },
      network: {
        title: "Chyba siete",
        description: "Skontrolujte pripojenie a skúste to znova",
      },
      notFound: {
        title: "Používateľ sa nenašiel",
        description:
          "Nenašiel sa žiadny registrovaný používateľ s týmto e-mailom",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny",
      },
    },
    success: {
      title: "Pozvánka spracovaná",
      description:
        "Ak má e-mail účet, táto osoba je teraz členom. Ešte nemá účet? Požiadajte ju, nech sa zaregistruje s týmto e-mailom, a potom ju pozvite znova.",
    },
    response: {
      email: "E-mail",
      role: "Rola",
    },
    widget: {
      notInTeam: "Zatiaľ bez prístupu",
      notInTeamHint:
        "{{email}} ešte nie je v tíme. Pošli tejto osobe odkaz. Keď sa zaregistruje s touto adresou, daj jej tu prístup ešte raz.",
      copySignup: "Kopírovať odkaz na registráciu",
      signupCopied: "Odkaz skopírovaný",
      checkAccess: "Skontrolovať prístup",
      granted: "Prístup udelený",
      grantedHint: "{{person}} má teraz prístup do firmy s rolou {{role}}.",
      back: "Späť k členom",
      invited: "Pozvánka spracovaná",
      invitedHint:
        "Ak má {{email}} účet, táto osoba je teraz členom. Ešte nemá účet? Požiadajte ju, nech sa zaregistruje s týmto e-mailom, a potom ju pozvite znova.",
    },
  },
};
