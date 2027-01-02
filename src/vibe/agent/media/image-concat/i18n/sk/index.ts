import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Obrázok",
    concat: "Spojenie",
    ai: "AI",
  },
  post: {
    title: "Spojiť obrázky",
    titleShort: "Spojiť obrázky",
    dynamicTitle: "Spojiť {{count}} obrázky",
    description:
      "Spoj viac obrázkov do jedného: vedľa seba, pod seba alebo do mriežky. Zadarmo.",
    aiDescription:
      "Spojí 2 až 12 obrázkov v zadanom poradí do jedného: vedľa seba (layout horizontal, predvolene), pod seba (vertical) alebo do riadkov a stĺpcov (grid, voliteľne columns). Obrázky dostanú výšku (horizontal, grid) alebo šírku (vertical) najmenšieho z nich; nič sa neoreže. Voliteľne gap v pixeloch (0-400) a background ako #rrggbb, #rrggbbaa alebo transparent (predvolene #000000). format webp (predvolene), jpeg alebo png. Zadaj imageUrls: presné hodnoty imageUrl obrázkov vytvorených tu alebo nahraných týmto používateľom (alebo verejný odkaz https; cudzie súbory sa odmietnu). Bez AI, zadarmo. Výsledok funguje ako jediný inputMediaUrl pre generate_image. Vracia imageUrl, width, height a imageCount. Cesty k súborom kopíruj znak po znaku z imageUrl, videoUrl, audioUrl alebo fileUrl, ktorú si dostal; ID súboru nikdy nepíš ani neskladaj z pamäti.",
    imageUrls: {
      label: "Obrázky v poradí",
      description:
        "Jeden odkaz na obrázok na riadok, prvý obrázok vľavo alebo hore. Len vlastné obrázky: súbory vytvorené alebo nahrané v tvojich chatoch či v štúdiu. Funguje aj verejný odkaz https.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    layout: {
      label: "Rozloženie",
      description:
        "Vedľa seba, pod seba alebo mriežka. Všetky obrázky dostanú rovnakú výšku (pod sebou: rovnakú šírku).",
      options: {
        horizontal: "Vedľa seba",
        vertical: "Pod seba",
        grid: "Mriežka",
      },
    },
    columns: {
      label: "Stĺpce mriežky",
      description:
        "Počet obrázkov v riadku mriežky. Prázdne: čo najviac do štvorca (4 obrázky = 2 x 2).",
    },
    gap: {
      label: "Medzera (px)",
      description: "Medzera medzi obrázkami, 0 až 400 pixelov.",
    },
    background: {
      label: "Pozadie",
      description:
        "Pre medzery a prázdne políčka mriežky použi #rgb, #rrggbb, #rrggbbaa alebo transparent.",
      placeholder: "#000000",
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
      label: "Spojiť obrázky",
      loadingText: "Spája sa...",
    },
    response: {
      imageUrl: "Spojený obrázok",
      width: "Šírka v pixeloch",
      height: "Výška v pixeloch",
      imageCount: "Spojené obrázky",
    },
    errors: {
      validation_failed: {
        title: "Skontroluj obrázky",
        description:
          "Zadaj 2 až 12 odkazov na obrázky a platné rozloženie, medzeru a pozadie.",
      },
      network_error: {
        title: "Chyba siete",
        description: "Server je nedostupný.",
      },
      unauthorized: {
        title: "Treba sa prihlásiť",
        description: "Prihlás sa, aby si mohol spájať obrázky.",
      },
      forbidden: {
        title: "Nepovolené",
        description: "Na tento nástroj nemáš oprávnenie.",
      },
      not_found: {
        title: "Obrázok sa nenašiel",
        description: "Jeden z obrázkov neexistuje alebo nie je tvoj.",
      },
      server_error: {
        title: "Chyba servera",
        description: "Pri spájaní obrázkov sa niečo pokazilo.",
      },
      unknown_error: {
        title: "Neznáma chyba",
        description: "Obrázky sa nepodarilo spojiť.",
      },
      unsaved_changes: {
        title: "Neuložené zmeny",
        description: "Najprv ulož zmeny.",
      },
      conflict: {
        title: "Konflikt",
        description: "Iná požiadavka to zmenila v rovnakom čase.",
      },
      imageUnavailable:
        "Obrázok {{position}} sa nepodarilo otvoriť. Použi presnú imageUrl obrázka, ktorý si tu vytvoril alebo nahral.",
      notAnImage:
        "Obrázok {{position}} nie je PNG, JPEG, WebP, GIF ani AVIF, alebo má viac ako {{megapixels}} megapixelov.",
      fileTooLarge: "Obrázok {{position}} má viac ako {{limit}} MB.",
      tooLarge:
        "S touto medzerou by bol spojený obrázok príliš veľký. Zmenši medzeru alebo použi menej obrázkov.",
      combineFailed: "Obrázky sa nepodarilo spojiť. Skús to znova.",
      storeFailed: "Spojený obrázok sa nepodarilo uložiť. Skús to znova.",
    },
    success: {
      title: "Obrázky spojené",
      description: "Tvoje obrázky sú teraz jeden súbor.",
    },
  },
  widget: {
    images: "Obrázky: {{count}}",
    size: "{{width}} x {{height}} px",
    free: "Zadarmo",
    download: "Stiahnuť",
    open: "Otvoriť v plnej veľkosti",
    combining: "Spájame tvoje obrázky...",
  },
};
