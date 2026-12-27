import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Reguły płatności Whop",
  description:
    "Sprawdź, kiedy Whop blokuje płatność, wymaga uwierzytelnienia 3D Secure lub wstrzymuje płatność do weryfikacji.",
  preAuthorizationOnly: "Tylko reguły przed autoryzacją",
  cardReviewOnly:
    "Tylko reguła weryfikacji kwalifikujących się płatności kartą",
  tag: "Ryzyko płatności",
  apply: "Zastosuj w Whop",
  applyHelp:
    "Wyłączone: pokaż, co się zmieni. Włączone: utwórz lub zaktualizuj reguły.",
  submit: "Sprawdź reguły",
  environment: "Środowisko Whop",
  applied: "Zastosowano",
  watchedEmails: "Konta pod obserwacją (zapisana karta)",
  rules: "Reguły",
  rule: {
    name: "Reguła",
    action: "Akcja",
    conditions: "Warunki",
    change: "Zmiana",
    status: "Status w Whop",
    ruleId: "ID reguły",
    error: "Błąd",
  },
  change: {
    create: "Utwórz",
    replace: "Zaktualizuj",
    unchanged: "Aktualna",
  },
  yes: "Tak",
  no: "Nie",
  done: "Reguły sprawdzone.",
  hold: "Wstrzymanie do weryfikacji",
  decision: {
    capture: "Pobierz",
    void: "Anuluj",
    review: "Wstrzymaj do weryfikacji",
  },
  reason: {
    highRiskOffer: "Odrzucono przed obciążeniem karty: wysokie ryzyko",
    score: "Ocena ryzyka",
    checkoutPolicy: "Zasady płatności kartą",
    scoringFailed: "Nie udało się ocenić ryzyka",
    noCheckout: "Nie znaleziono transakcji",
  },
  outcome: {
    pending: "Czeka na Whop",
    held: "Oczekuje na ręczną weryfikację",
    captured: "Pobrano",
    voided: "Anulowano, nic nie pobrano",
    capturedBeforeVoid: "Pobrano przed naszym anulowaniem",
    releasedBeforeCapture: "Zwolniono przed pobraniem",
  },
  errors: {
    decision: "Nie udało się rozstrzygnąć wstrzymanej płatności: {{error}}",
    unauthorized: "Zaloguj się jako administrator.",
    forbidden: "Dostęp tylko dla administratorów.",
    notFound: "Nie znaleziono konta Whop.",
    validation: "Sprawdź żądanie.",
    conflict: "Trwa inna zmiana reguł. Spróbuj ponownie.",
    server: "Nie udało się sprawdzić reguł Whop.",
    network: "Błąd sieci. Spróbuj ponownie.",
    unsaved: "Niezapisane zmiany.",
    unknown: "Coś poszło nie tak.",
  },
  email: {
    declined:
      "Odrzuciliśmy płatność w wysokości {{amount}} przed obciążeniem karty.",
    paymentOptions: "Zobacz opcje płatności",
    subject: "Twoja płatność została anulowana. Nic nie pobraliśmy.",
    cancelled:
      "Nie udało nam się potwierdzić płatności kartą na {{amount}}, więc anulowaliśmy ją, zanim przepłynęły pieniądze. Twoja karta nie została obciążona.",
    free: "Nadal możesz korzystać z darmowego planu.",
    options:
      "Żeby mimo to dostać abonament: potwierdź teraz tożsamość i spróbuj ponownie kartą. Albo zapłać od razu kryptowalutą.",
    verifyButton: "Potwierdź tożsamość",
    cryptoButton: "Zapłać kryptowalutą",
  },
};
