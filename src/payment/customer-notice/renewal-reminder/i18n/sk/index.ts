import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payments: "platby",
  },
  run: {
    title: "Pripomienky obnovenia",
    titleShort: "Pripomienky obnovenia",
    description:
      "Pošle predplatiteľom Whop e-mail 3 dni pred obnovením, raz za obdobie. Skúšobný beh ukáže, koho sa to týka, a nič nepošle.",
    taskDescription:
      "Každú hodinu: pripomenúť predplatiteľom Whop obnovenie 3 dni vopred",
    endingPlans: "Jednorazovo zaplatené plány",
    endingPlansHint:
      "Napísať aj tým, ktorým plán končí a neobnovuje sa (UPI), s odkazom na opätovnú platbu",
    dryRun: "Skúšobný beh",
    dryRunHint: "Ukázať, koho sa to týka, bez odosielania",
    due: "Na odoslanie",
    sent: "Odoslané",
    steps: "Predplatné",
    submit: "Spustiť pripomienky",
    success: "Pripomienky skontrolované",
    nothing: "V najbližších 3 dňoch sa neobnovuje žiadne predplatné",
    nothingHint:
      "Tu sa zobrazia predplatné, ktoré sa do 3 dní automaticky obnovia.",
    subscription: "Predplatné",
    renewsAt: "Obnoví sa",
    outcomeLabel: "Výsledok",
    outcome: {
      due: "Na odoslanie (skúška)",
      sent: "Odoslané",
      alreadySent: "Pre toto obdobie už odoslané",
      failed: "Odoslanie zlyhalo, ďalší beh to skúsi znova",
      noPayment: "Nenašla sa zaplatená platba",
    },
    errors: {
      validation: {
        title: "Neplatná požiadavka",
        description: "Skontroluj údaje a skús znova",
      },
      unauthorized: {
        title: "Treba sa prihlásiť",
        description: "Prihlás sa ako admin",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Len pre adminov",
      },
      notFound: {
        title: "Nenájdené",
        description: "Nie je čo pripomínať",
      },
      server: {
        title: "Chyba servera",
        description: "Beh pripomienok zlyhal",
      },
      network: {
        title: "Chyba siete",
        description: "Server je nedostupný",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Niečo sa pokazilo",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Najprv ulož zmeny",
      },
      conflict: {
        title: "Konflikt",
        description: "Prebieha iný beh",
      },
    },
  },
};
