import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Profil Twórcy",
  tags: {
    creator: "tworca",
    profile: "profil",
    public: "publiczny",
  },
  get: {
    title: "Pobierz profil twórcy",
    titleShort: "Profil twórcy",
    description: "Publiczny profil twórcy skilla z bio, linkami i skillami",
    form: {
      title: "Profil twórcy",
      description: "Publiczny profil twórcy skilla",
      creatorId: {
        label: "ID twórcy",
        description: "ID lub slug twórcy",
      },
    },
    response: {
      title: "Profil twórcy",
      description: "Publiczne dane profilu twórcy",
      publicName: "Nazwa wyswietlana",
      avatarUrl: "Avatar",
      bio: "Bio",
      websiteUrl: "Strona",
      twitterUrl: "X / Twitter",
      youtubeUrl: "YouTube",
      instagramUrl: "Instagram",
      tiktokUrl: "TikTok",
      githubUrl: "GitHub",
      facebookUrl: "Facebook",
      discordUrl: "Discord",
      tribeUrl: "Tribe",
      rumbleUrl: "Rumble",
      odyseeUrl: "Odysee",
      nostrUrl: "Nostr",
      gabUrl: "Gab",
      creatorAccentColor: "Kolor akcentu",
      creatorHeaderImageUrl: "Obraz naglówka",
      referralCode: "Kod polecajacy",
      appName: "Nazwa aplikacji",
      leadMagnetActive: "Lead magnet aktywny",
      leadMagnetHeadline: "Nagłówek lead magnet",
      leadMagnetButtonText: "Przycisk lead magnet",
      skills: "Skille",
    },
    errors: {
      validation: {
        title: "Blad walidacji",
        description: "Nieprawidlowe zapytanie",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Brak autoryzacji",
      },
      forbidden: { title: "Zabroniony", description: "Brak dostepu" },
      notFound: {
        title: "Nie znaleziono",
        description: "Twórca nie znaleziony",
        detail: "Nie ma profilu twórcy dla {{userId}}",
      },
      conflict: { title: "Konflikt", description: "Konflikt zapytania" },
      network: { title: "Blad sieci", description: "Blad sieci" },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Niezapisane zmiany",
      },
      internal: {
        title: "Blad serwera",
        description: "Wewnetrzny blad",
        detail: "Nie udało się wczytać profilu twórcy: {{error}}",
      },
      unknown: { title: "Nieznany blad", description: "Nieznany blad" },
    },
    success: {
      title: "Profil twórcy",
      description: "Profil twórcy pobrany",
    },
  },
  widget: {
    notFound: {
      title: "Twórca nie znaleziony",
      description: "Ten profil nie istnieje lub został usunięty.",
      back: "Wróć na stronę główną",
    },
    skills: {
      title: "Umiejętności",
    },
    referral: {
      label: "Kod polecający",
    },
    nav: {
      backArrow: "\u2190",
      copyright: "\u00a9",
    },
  },
  meta: {
    title: "{{publicName}} - Profil twórcy",
    description:
      "{{publicName}} tworzy własne skille AI na {{appName}}. Przeglądaj publiczne skille, sprawdzaj modele i zacznij czat bezpośrednio w przeglądarce.",
    notFound: "Nie znaleziono twórcy - {{appName}}",
  },
};
