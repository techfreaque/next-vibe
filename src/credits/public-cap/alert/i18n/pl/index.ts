import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  mail: {
    subject: "Wykorzystano {{percent}} dziennego limitu bezpłatnego",
    hourly: "Darmowy plan: {{trigger}}",
    full: "Wyczerpano limit godzinowy",
    refused: "Limit godzinowy odrzucił żądania",
    step: "Wyczerpano bieżącą transzę",
    reopen: "Żądania czekały na kolejną godzinę",
    usage:
      "Wykorzystano {{used}} z {{cap}} wspólnych kredytów dziennych ({{percent}}).",
    checked: "Sprawdzono o {{time}} UTC.",
    reset: "Limit dzienny odnowi się o {{time}} UTC.",
    cost: "Szacowany koszt dostawcy: {{used}} wykorzystano, {{cap}} przy pełnym limicie.",
    coverage:
      "Mamy ceny dostawcy dla {{priced}} z {{total}} kredytów. Resztę oszacowano według stawki standardowej bez marży.",
    raise: "Aby zwiększyć limit dzienny, uruchom {{command}}.",
    top: "Najwięksi odbiorcy według kredytów",
    pools: "Pule",
    users: "Zalogowane konta",
    leads: "Goście",
    consumers: "{{group}} z odnotowanym zużyciem: {{count}}",
    effect:
      "Po wyczerpaniu limitu goście i konta bez płatnych kredytów odzyskają dostęp do salda bezpłatnego po odnowieniu limitu. Płatne kredyty nadal działają.",
    early:
      "Żądanie może zostać odrzucone wcześniej, jeśli jego szacowany koszt przekracza pozostały limit.",
    slots: "Limity godzinowe (UTC) dzielone na {{steps}} transz",
    elapsed:
      "Pierwsze odnotowane przekroczenie lub odrzucenie po {{minutes}} min",
    refusals: "Odrzucenia",
    stepWait: "Oczekiwanie na kolejną transzę",
    reopenWait: "Oczekiwanie na kolejną godzinę",
  },
  quotaAlertTitle: "Alert o limicie darmowych kredytów",
  action: "Sprawdź zużycie",
  description:
    "Thea wysyła e-mail do zespołu, gdy zużycie darmowych kredytów dojdzie do 80% lub 100% dziennego limitu.",
  alertsSent: "Wysłane alerty",
  success: {
    title: "Zużycie sprawdzone",
    description: "Sprawdzanie dobiegło końca.",
  },
  errors: {
    failed: {
      title: "Nie udało się sprawdzić zużycia",
      description: "Sprawdź przyczynę w logach serwera.",
    },
  },
};
