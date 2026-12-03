import { regionalCountryNames } from "next-vibe/core/i18n/core/regions";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Leads",
  countries: {
    ...regionalCountryNames("pl"),
    global: "Globalny",
    de: "Niemcy",
    pl: "Polska",
    fr: "Francja",
    us: "USA",
  },
  languages: {
    it: "Włoski",
    es: "Hiszpański",
    sk: "Słowacki",
    hi: "Hindi",
    pt: "Portugalski",
    id: "Indonezyjski",
    en: "Angielski",
    de: "Niemiecki",
    pl: "Polski",
    fr: "Francuski",
  },
  enums: {
    campaignType: {
      leadCampaign: "Kampania leadów",
      newsletter: "Newsletter",
      signupNurture: "Pielęgnacja rejestracji",
      retention: "Retencja",
      winback: "Odzyskanie",
      transactional: "Transakcyjny",
      notification: "Powiadomienie",
      system: "System",
    },
    emailJourneyVariant: {
      uncensoredConvert: "Bez cenzury konwertuj",
      sideHustle: "Dodatkowy zarobek",
      quietRecommendation: "Cicha rekomendacja",
      signupNurture: "Pielęgnacja rejestracji",
      retention: "Retencja",
      winback: "Odzyskanie",
      newsletterMay2026: "Newsletter maj 2026",
      newsletterNov2026: "Newsletter listopad 2026",
    },
    emailCampaignStage: {
      notStarted: "Nie rozpoczęto",
      initial: "Początkowy",
      followup1: "Kontynuacja 1",
      followup2: "Kontynuacja 2",
      followup3: "Kontynuacja 3",
      nurture: "Pielęgnacja",
      reactivation: "Reaktywacja",
    },
    leadStatus: {
      new: "Nowy",
      pending: "Oczekujący",
      campaignRunning: "Kampania aktywna",
      websiteUser: "Użytkownik strony",
      newsletterSubscriber: "Subskrybent newslettera",
      inContact: "W kontakcie",
      signedUp: "Zarejestrowany",
      subscriptionConfirmed: "Subskrypcja potwierdzona",
      unsubscribed: "Wypisany",
      bounced: "Odrzucony",
      invalid: "Nieprawidłowy",
    },
    leadSource: {
      website: "Strona internetowa",
      socialMedia: "Social media",
      emailCampaign: "Kampania e-mail",
      referral: "Polecenie",
      csvImport: "Import CSV",
    },
  },
  tags: {
    campaigns: "Campaigns",
    leads: "Leads",
  },
  post: {
    title: "Test Mail",
    titleShort: "E-mail testowy",
    description: "Wyślij testowy e-mail z niestandardowymi danymi leadu",
    form: {
      title: "Konfiguracja Test Mail",
      description: "Skonfiguruj parametry test mail i dane leadu",
    },
    campaignType: {
      label: "Typ kampanii",
      description: "Typ kampanii e-mailowej",
      placeholder: "Wprowadź typ kampanii",
    },
    emailJourneyVariant: {
      label: "Wariant podróży e-mail",
      description: "Wariant testowy A/B dla podróży e-mail",
      placeholder: "Wybierz wariant podróży",
    },
    emailCampaignStage: {
      label: "Etap kampanii e-mail",
      description: "Aktualny etap kampanii e-mail",
      placeholder: "Wybierz etap kampanii",
    },
    testEmail: {
      label: "Adres testowy e-mail",
      description: "Adres e-mail, na który zostanie wysłany test mail",
      placeholder: "test@example.com",
    },
    leadData: {
      title: "Dane leadu",
      description: "Informacje o leadzie dla renderowania szablonu",
      businessName: {
        label: "Nazwa firmy",
        description: "Nazwa firmy",
        placeholder: "Acme Corporation",
      },
      contactName: {
        label: "Nazwa kontaktu",
        description: "Nazwa osoby kontaktowej",
        placeholder: "Jan Kowalski",
      },
      website: {
        label: "Strona internetowa",
        description: "URL strony internetowej firmy",
        placeholder: "https://example.com",
      },
      country: {
        label: "Kraj",
        description: "Kod kraju",
        placeholder: "GLOBAL",
      },
      language: {
        label: "Język",
        description: "Preferowany kod języka",
        placeholder: "pl",
      },
      status: {
        label: "Status",
        description: "Status leadu",
        placeholder: "NEW",
      },
      source: {
        label: "Źródło",
        description: "Źródło leadu",
        placeholder: "WEBSITE",
      },
      notes: {
        label: "Notatki",
        description: "Dodatkowe notatki o leadzie",
        placeholder: "Wprowadź dodatkowe notatki",
      },
    },
    response: {
      title: "Wynik testowego e-maila",
      description: "Wynik wysłania testowego e-maila",
      success: {
        content: "Sukces",
      },
      messageId: {
        content: "ID wiadomości",
      },
      testEmail: {
        content: "Testowy e-mail",
      },
      subject: {
        content: "Temat e-maila",
      },
      sentAt: {
        content: "Wysłano o",
      },
    },
    errors: {
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Wymagana autoryzacja",
      },
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe parametry żądania",
      },
      server: {
        title: "Błąd serwera",
        description: "Wystąpił wewnętrzny błąd serwera",
        detail: "Wysyłka testowa nie powiodła się: {{error}}",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieznany błąd",
      },
      network: {
        title: "Błąd sieci",
        description: "Wystąpił błąd sieci",
      },
      forbidden: {
        title: "Zabronione",
        description: "Dostęp zabroniony",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Zasób nie został znaleziony",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Istnieją niezapisane zmiany",
      },
      conflict: {
        title: "Konflikt",
        description: "Wystąpił konflikt danych",
      },
      templateNotFound: {
        title:
          "Brak szablonu dla {{emailJourneyVariant}} / {{emailCampaignStage}}",
        description: "Nie znaleziono szablonu e-mail dla podanych parametrów",
      },
      sendingFailed: {
        title:
          "Wysyłka do {{recipient}} nie powiodła się ({{subject}}): {{error}}",
        description: "Nie udało się wysłać testowego e-maila",
      },
    },
    success: {
      title: "Sukces",
      description: "Testowy e-mail wysłany pomyślnie",
    },
    selectionCriteria: "Kryteria wyboru SMTP",
    widget: {
      title: "Wyślij testowy e-mail",
      send: "Wyślij testowy e-mail",
      sending: "Wysyłanie...",
      successMessage: "Testowy e-mail wysłany pomyślnie",
      sentTo: "Wysłano do: ",
      subject: "Temat: ",
      sentAt: "Wysłano o: ",
      campaignConfig: "Konfiguracja kampanii",
      sendAnother: "Wyślij kolejny",
    },
  },
};
