import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Obrázok",
    upscale: "Zväčšenie",
    ai: "AI",
  },
  post: {
    title: "Zväčšiť obrázok",
    titleShort: "Zväčšiť",
    dynamicTitle: "Zväčšenie {{scale}}x",
    dynamicTitleSize: "Zväčšiť na {{width}} x {{height}}",
    description:
      "Zväčší obrázok 2x alebo 4x a zostrí jemné detaily bez zmeny obsahu, alebo na presný rozmer. Zadaj inputMediaUrl (imageUrl z generate_image, absolútnu HTTP(S) adresu obrázka alebo cestu k súboru v úložisku či z Cortexu) a scale (2 alebo 4, predvolene 2). Pre presný rozmer zadaj targetWidth a/alebo targetHeight (do 8192): použije sa najmenší dostatočný faktor a výsledok sa presne prispôsobí (stred zostane, pri iných pomeroch strán sa okraje orežú rovnomerne; jedna strana sama zachová tvar). Cieľ, ktorý nie je väčší ako obrázok, je len zmena veľkosti: zadarmo. format webp (predvolene), jpeg alebo png. Krok s AI potrebuje aspoň 256x256 pixelov. Vracia imageUrl, width, height, appliedScale a creditCost. Cesty k súborom kopíruj znak po znaku z imageUrl, videoUrl, audioUrl alebo fileUrl, ktorú si dostal; ID súboru nikdy nepíš ani neskladaj z pamäti.",
    form: {
      title: "Zväčšiť obrázok",
      description: "Vyber obrázok a mieru zväčšenia",
    },
    inputMediaUrl: {
      label: "URL obrázka",
      description:
        "Obrázok na zväčšenie: odkaz na súbor PNG, JPEG alebo WebP, alebo jeden z tvojich vygenerovaných obrázkov.",
      placeholder: "https://",
      previewFailed:
        "Náhľad sa nepodarilo načítať. Vlož priamy odkaz na obrázkový súbor (PNG, JPEG alebo WebP), nie webovú stránku ani odkaz na zdieľanie.",
    },
    scale: {
      label: "Miera zväčšenia",
      description:
        "2x zdvojnásobí šírku aj výšku, 4x ich zoštvornásobí; veľmi veľké obrázky sa obmedzia na približne 16 megapixelov.",
      x2: "2x",
      x4: "4x",
    },
    targetWidth: {
      label: "Presná šírka",
      description: "Výsledná šírka v pixeloch. Nechaj prázdne pre faktor.",
    },
    targetHeight: {
      label: "Presná výška",
      description: "Výsledná výška v pixeloch. Jedna strana sama zachová tvar.",
    },
    format: {
      label: "Formát súboru",
      description:
        "PNG zachová každý pixel. Súbory WebP sú oveľa menšie. JPEG otvoríte všade.",
      options: {
        png: "PNG",
        webp: "WebP",
        jpeg: "JPEG",
      },
    },
    backButton: {
      label: "Späť",
    },
    submitButton: {
      label: "Zväčšiť obrázok",
      loadingText: "Zväčšuje sa...",
    },
    response: {
      imageUrl: "Zväčšený obrázok",
      creditCost: "Použité kredity",
      width: "Šírka v pixeloch",
      height: "Výška v pixeloch",
      appliedScale: "Použitý faktor",
    },
    errors: {
      validation_failed: {
        title: "Skontroluj zadanie",
        description: "Pridaj URL obrázka a zvoľ 2x alebo 4x.",
      },
      network_error: {
        title: "Chyba siete",
        description: "Služba na zväčšovanie obrázkov je nedostupná.",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Prihlás sa a môžeš zväčšovať obrázky.",
      },
      forbidden: {
        title: "Nepovolené",
        description: "Na tento nástroj nemáš oprávnenie.",
      },
      not_found: {
        title: "Obrázok sa nenašiel",
        description: "Obrázok sa nepodarilo nájsť.",
      },
      server_error: {
        title: "Chyba servera",
        description: "Pri zväčšovaní obrázka sa niečo pokazilo.",
      },
      unknown_error: {
        title: "Neznáma chyba",
        description: "Obrázok sa nepodarilo zväčšiť.",
      },
      unsaved_changes: {
        title: "Neuložené zmeny",
        description: "Najprv ulož zmeny.",
      },
      conflict: {
        title: "Konflikt",
        description: "Iná požiadavka to zmenila v rovnakom čase.",
      },
      providerUnavailable:
        "Zväčšovanie teraz na tomto serveri nie je dostupné.",
      imageUnavailable:
        "Obrázok nie je dostupný. Bol vymazaný alebo patrí do chatu, ktorý nemôžeš otvoriť. Použi obrázok z tohto chatu alebo ho nahraj znova.",
      imageUnreachable:
        "Obrázok sa nepodarilo stiahnuť z {{host}} (stav {{status}}). Použi priamy odkaz na súbor obrázka.",
      notAnImage: "Tento súbor nie je obrázok PNG, JPEG ani WebP.",
      tooSmall:
        "Obrázok má {{width}}x{{height}} pixelov. Na zväčšenie potrebuje aspoň 256x256.",
      tooLarge: "Súbor obrázka je väčší ako {{limit}} MB.",
      upscaleFailed: "Obrázok sa nepodarilo zväčšiť: {{error}}",
      contentRejected: "Poskytovateľ tento obrázok odmietol.",
      noImage: "Poskytovateľ nevrátil žiadny obrázok. Nič sme ti nestiahli.",
      resizeFailed:
        "Obrázok sa nepodarilo zmenšiť ani zväčšiť. Nič sme ti nestrhli.",
    },
    success: {
      title: "Obrázok je zväčšený",
      description: "Tvoj väčší a ostrejší obrázok je pripravený.",
    },
  },
  widget: {
    perImage: "Kredity za obrázok: {{amount}}",
    size: "{{width}} x {{height}} px",
    download: "Stiahnuť",
    creating: "Tvoj obrázok sa zväčšuje...",
    open: "Otvoriť v plnej veľkosti",
  },
};
