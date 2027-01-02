import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Obrázok",
    vision: "Počítačové videnie",
    ai: "AI",
  },
  post: {
    title: "Opísať obrázok",
    titleShort: "Opísať obrázok",
    dynamicTitle: "Opísať súbor {{filename}}",
    description:
      "Zisti, čo je na obrázku. Pozrie sa naň model na analýzu obrazu z tvojich nastavení.",
    aiDescription:
      "Opíš obrázok pomocou modelu na analýzu obrazu zvoleného v nastaveniach. Cesty k súborom kopíruj znak po znaku z imageUrl, videoUrl, audioUrl alebo fileUrl, ktorú si dostal; ID súboru nikdy nepíš ani neskladaj z pamäti. Prijíma iba fileUrl a context: pole model neexistuje a volanie nemôže vybrať iný model.",
    fileUrl: {
      label: "URL obrázka",
      description:
        "Povinná adresa URL alebo cesta obrázka. Skopíruj presnú cestu prílohy, cestu Cortex, imageUrl alebo priamu HTTP(S) adresu obrázka (nie webovej stránky); nevolaj describe_image bez adresy obrázka.",
    },
    context: {
      label: "Kontext",
      description: "Môžeš spresniť, na čo sa má model zamerať.",
      placeholder: "Opíš tento obrázok a zameraj sa na…",
    },
    submitButton: {
      label: "Opísať obrázok",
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
        description:
          "Nahraj obrázok alebo zadaj priamy odkaz na verejne dostupný obrázok.",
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
        description: "Obrázok sa nenašiel.",
      },
      remoteDownloadTimedOut:
        "Čas na stiahnutie obrázka vypršal. Nahraj obrázok alebo pošli iný priamy odkaz na pôvodný súbor.",
      server_error: {
        title: "Chyba servera",
        description: "Pri vytváraní opisu obrázka nastala neočakávaná chyba.",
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
        "Nie je nastavený žiadny model na rozpoznávanie obsahu obrázkov.",
      descriptionFailed: "Obrázok sa nepodarilo opísať: {{error}}",
      contentRefused:
        "{{model}} odmietol opísať tento obrázok. Tieto modely ho dokážu opísať: {{models}}. Požiadaj používateľa, aby jeden z nich nastavil ako model pre obrázky, a skús to znova.",
      pickedModelUnavailable:
        "Tvoj model pre obrázky {{model}} tu teraz nebeží. Obrázky opíšu tieto modely: {{models}}. Vyber si jeden a skús to znova.",
      insufficientCredits:
        "Nedostatok kreditov. Zostatok: {{balance}}. Potrebné množstvo: {{minimum}}.",
      balanceCheckFailed: "Zostatok kreditov sa nepodarilo overiť.",
      creditsFailed: "Kredity sa nepodarilo odpočítať.",
    },
    success: {
      title: "Opis obrázka je hotový",
      description: "Model dokončil opis obrázka.",
    },
  },
};
