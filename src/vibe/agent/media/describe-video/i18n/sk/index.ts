import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    vision: "Počítačové videnie",
    ai: "AI",
  },
  post: {
    title: "Opísať video",
    titleShort: "Opísať video",
    dynamicTitle: "Opísať súbor {{filename}}",
    description:
      "Zisti, čo sa deje vo videu. Pozrie si ho model na analýzu obrazu z tvojich nastavení.",
    aiDescription:
      "Opíš video pomocou modelu na analýzu obrazu zvoleného v nastaveniach. Cesty k súborom kopíruj znak po znaku z imageUrl, videoUrl, audioUrl alebo fileUrl, ktorú si dostal; ID súboru nikdy nepíš ani neskladaj z pamäti. Prijíma iba fileUrl a context: pole model neexistuje a volanie nemôže vybrať iný model.",
    fileUrl: {
      label: "URL videa",
      description:
        "Video súbor: videoUrl alebo cesta prílohy z tohto chatu, alebo priamy odkaz na súbor MP4 či WebM. Stránka, ktorá video iba zobrazuje (TikTok, YouTube, príspevok), nie je súbor.",
    },
    context: {
      label: "Kontext",
      description: "Môžeš spresniť, na čo sa má model zamerať.",
      placeholder: "Opíš toto video a zameraj sa na…",
    },
    submitButton: {
      label: "Opísať video",
      loadingText: "Vytvára sa opis…",
    },
    response: {
      text: "Opis",
      model: "Použitý model",
      creditCost: "Spotrebované kredity",
    },
    errors: {
      validation_failed: {
        title: "Neplatné údaje",
        description: "Zadaj platnú adresu videa.",
      },
      network_error: {
        title: "Chyba siete",
        description: "Nepodarilo sa pripojiť k službe na rozpoznávanie obrazu.",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Ak chceš túto funkciu použiť, prihlás sa.",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Na použitie tejto funkcie nemáš oprávnenie.",
      },
      not_found: {
        title: "Nenašlo sa",
        description: "Video sa nenašlo.",
      },
      server_error: {
        title: "Chyba servera",
        description: "Pri vytváraní opisu videa nastala neočakávaná chyba.",
      },
      unknown_error: {
        title: "Neznáma chyba",
        description: "Nastala neznáma chyba.",
      },
      unsaved_changes: {
        title: "Neuložené zmeny",
        description: "Pred vytvorením opisu si ulož zmeny.",
      },
      conflict: {
        title: "Konflikt",
        description: "Nastal konflikt.",
      },
      noVisionModel:
        "Nie je nastavený žiadny model na rozpoznávanie obsahu videa.",
      inlineVideoSizeLimit:
        "Video je príliš veľké na odoslanie modelu na analýzu obrazu.",
      descriptionFailed: "Video sa nepodarilo opísať: {{error}}",
      contentRefused:
        "{{model}} odmietol opísať toto video. Tieto modely ho dokážu opísať: {{models}}. Požiadaj používateľa, aby jeden z nich nastavil ako model pre video, a skús to znova.",
      pickedModelUnavailable:
        "Tvoj model pre videá {{model}} tu teraz nebeží. Videá opíšu tieto modely: {{models}}. Vyber si jeden a skús to znova.",
      insufficientCredits:
        "Nedostatok kreditov. Zostatok: {{balance}}. Potrebné množstvo: {{minimum}}.",
      balanceCheckFailed: "Zostatok kreditov sa nepodarilo overiť.",
      unplayableVideo:
        "Tento súbor nemá prehrateľný obraz videa (iba zvuk alebo video bez snímok), takže sa nedá opísať. Pošli MP4 alebo WebM so skutočným záznamom.",
      stillImageNotVideo:
        "Tento súbor je statický obrázok, nie video. Na obrázky použi describe_image.",
      webPageNotVideo:
        "Tento odkaz vrátil webovú stránku, nie video súbor. Zadaj priamu MP4 alebo WebM URL adresu alebo požiadaj používateľa, aby video nahral.",
      creditsFailed: "Kredity sa nepodarilo odpočítať.",
    },
    success: {
      title: "Opis videa je hotový",
      description: "Model dokončil opis videa.",
    },
  },
};
