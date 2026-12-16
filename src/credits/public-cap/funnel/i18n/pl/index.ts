import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    credits: "kredyty",
    freeTier: "darmowy dostęp",
  },
  get: {
    title: "Darmowy dostęp: podpowiedź",
    titleShort: "Podpowiedź",
    description:
      "Twój darmowy dostęp w tej chwili: etap tej godziny, Twój poziom, jego dzienny limit i kolejny krok, który daje więcej kredytów.",
    stage: "Etap w tej godzinie",
    nextSlotAt: "Następne okno godzinowe",
    tier: "Twój darmowy poziom",
    prompt: "Kolejny krok",
    promptReason: "Dlaczego teraz",
    freeAllowance: "Darmowe kredyty na miesiąc",
    freeLeft: "Pozostałe darmowe kredyty",
    dailyLimit: "Dzienny limit w godzinach szczytu",
    nextDailyLimit: "Dzienny limit po kolejnym kroku",
    notifyAvailable: "E-mail, gdy znów zrobi się miejsce",
    success: {
      title: "Stan darmowego dostępu wczytany",
      description: "Stan Twojego darmowego dostępu jest aktualny.",
    },
  },
  post: {
    title: "Zdarzenie podpowiedzi",
    titleShort: "Zdarzenie",
    description:
      "Zapisuje, że podpowiedź darmowego dostępu została pokazana, użyta lub zamknięta, albo zamawia e-mail na otwarcie następnego okna godzinowego.",
    metric: {
      label: "Zdarzenie",
      description: "pokazano, kliknięto, zamknięto lub powiadomienie",
    },
    stage: {
      label: "Etap",
      description: "Etap godzinowy, w którym pokazano podpowiedź",
    },
    prompt: {
      label: "Podpowiedź",
      description: "signup, newsletter, plan lub slotFull",
    },
    clientEventId: "Identyfikator zdarzenia",
    recorded: "Zapisano",
    notifyAt: "E-mail wyjdzie o",
    success: {
      title: "Zapisano",
      description: "Zdarzenie zostało zapisane.",
    },
  },
  errors: {
    notifyUnavailable:
      "Powiadomienia e-mail wymagają konta z adresem, na który da się dostarczyć pocztę.",
    validation: {
      title: "Nieprawidłowe żądanie",
      description: "Sprawdź wartości zdarzenia, etapu i podpowiedzi.",
    },
    network: {
      title: "Błąd sieci",
      description: "Połączenie zostało przerwane. Spróbuj jeszcze raz.",
    },
    unauthorized: {
      title: "Nie jesteś zalogowany",
      description: "Zaloguj się, żeby z tego skorzystać.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Twoje konto nie ma do tego dostępu.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Nic nie znaleziono dla tego żądania.",
    },
    server: {
      title: "Błąd serwera",
      description:
        "Nie udało się wczytać ani zapisać stanu darmowego dostępu. Spróbuj za chwilę.",
    },
  },
  prompt: {
    dismiss: "Zamknij",
    used: "W tym miesiącu zużyto już {{used}} z Twoich {{allowance}} darmowych kredytów.",
    busy: "Godzina szczytu w darmowym dostępie.",
    signup: {
      title:
        "Załóż darmowe konto: +{{bonus}} kredytów co miesiąc i zapisane czaty",
      benefit:
        "Z kontem dostajesz co miesiąc {{bonus}} kredytów więcej, a czaty masz na każdym urządzeniu.",
      limited:
        "Godzina szczytu: gość ma {{limit}} darmowych kredytów dziennie, darmowe konto aż {{next}}.",
      cta: "Załóż darmowe konto",
    },
    newsletter: {
      title: "Potwierdź newsletter: +{{bonus}} kredytów co miesiąc",
      benefit: "Newsletter dorzuca Ci co miesiąc {{bonus}} kredytów na konto.",
      limited:
        "Godzina szczytu: konto ma {{limit}} darmowych kredytów dziennie, z newsletterem aż {{next}}.",
      consent:
        "Zapisujemy {{email}}. Potwierdzasz jednym kliknięciem w mailu, wypisujesz się też jednym.",
      cta: "Odbierz +{{bonus}} kredytów",
      claiming: "Zapisuję...",
      pending: "Jeszcze chwila: kliknij link, który wysłaliśmy na {{email}}.",
    },
    plan: {
      title: "Starter: {{credits}} kredytów miesięcznie za {{price}}",
      benefit: "Płatne kredyty nigdy nie czekają na darmowe limity.",
      limited:
        "Godzina szczytu: darmowe korzystanie to maksymalnie {{limit}} kredytów dziennie. Płatnych kredytów to nie dotyczy.",
      cta: "Wybieram Starter",
    },
  },
  widget: {
    stage: {
      normal: "Normalnie",
      prompt: "Duży ruch",
      limited: "Dzienne limity włączone",
      slotFull: "Ta godzina jest pełna",
      exhausted: "Na dziś wykorzystane",
    },
    tier: {
      guest: "Gość",
      account: "Konto",
      accountNewsletter: "Konto + newsletter",
    },
    nextSlot: "Następne okno {{time}}",
    none: "Na razie nie ma nic do dodania.",
  },
};
