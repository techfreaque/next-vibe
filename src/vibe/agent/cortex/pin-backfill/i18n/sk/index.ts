import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { maintenance: "Údržba" },
  post: {
    title: "Pripnúť uložené súbory s pravidlami",
    titleShort: "Pripnúť pravidlá",
    description:
      "Pripne súbory s pravidlami uložené v Cortexe skôr, než sa začali pripínať samy, aby pravidlá platili v každej konverzácii. Súbory, ktoré niekto odopol alebo archivoval, ostanú bez zmeny. Skúška iba počíta.",
    container: {
      title: "Súbory s pravidlami",
      description: "Spočítať alebo pripnúť nepripnuté súbory s pravidlami",
    },
    fields: {
      dryRun: { label: "Skúška", description: "Iba spočíta, nič nezmení" },
      userId: {
        label: "ID účtu",
        description: "Iba tento účet. Prázdne: všetky účty",
      },
    },
    response: {
      files: "Nepripnuté súbory",
      users: "Účty",
      filesOverLimit: "Súbory nad limitom promptu",
      filesPinned: "Pripnuté súbory",
    },
    success: {
      title: "Hotovo",
      description: "Súbory s pravidlami skontrolované",
    },
  },
  errors: {
    server: {
      title: "Pripnutie zlyhalo",
      description: "Súbory s pravidlami sa nepodarilo pripnúť",
    },
  },
};
