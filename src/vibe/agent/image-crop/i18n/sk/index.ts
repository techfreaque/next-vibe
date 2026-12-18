import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Obrázok",
    crop: "Orezanie",
    ai: "AI",
  },
  post: {
    title: "Orezať obrázok",
    titleShort: "Orezať obrázok",
    dynamicTitle: "Orezať na {{ratio}}",
    description:
      "Oreže obrázok a zmení jeho veľkosť bez AI. Zadarmo. Zadaj inputMediaUrl: presnú imageUrl obrázka vytvoreného tu alebo nahraného týmto používateľom (externé odkazy sa odmietnu). Voliteľné kroky v tomto poradí: 1) výrez pomocou x, y (ľavý horný roh, predvolene 0), cropWidth a cropHeight v pixeloch originálu. 2) aspectRatio ako Š:V (napr. 9:16) a/alebo targetWidth/targetHeight (do 8192). fit určuje, ako vznikne nový tvar: crop (predvolene) rovnomerne oreže okraje a nechá stred, pad zmestí celý obrázok a zvyšok vyplní farbou background (#rrggbb, #rrggbbaa alebo transparent), stretch mení šírku a výšku zvlášť. Jedna cieľová strana sama zachová tvar. format webp (predvolene) alebo png. Vracia imageUrl, width, height, sourceWidth a sourceHeight. Cestu skopíruj znak po znaku z imageUrl alebo fileUrl, ktorú si dostal; ID súboru nikdy nepíš ani neskladaj z pamäti.",
    inputMediaUrl: {
      label: "Obrázok",
      description:
        "Odkaz na jeden z tvojich obrázkov: vytvorený alebo nahraný v chatoch či v štúdiu.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    x: {
      label: "Zľava (x)",
      description: "Pixely od ľavého okraja po výrez. Predvolene 0.",
    },
    y: {
      label: "Zhora (y)",
      description: "Pixely od horného okraja po výrez. Predvolene 0.",
    },
    cropWidth: {
      label: "Šírka výrezu",
      description: "Šírka výrezu v pixeloch originálu.",
    },
    cropHeight: {
      label: "Výška výrezu",
      description: "Výška výrezu v pixeloch originálu.",
    },
    aspectRatio: {
      label: "Pomer strán",
      description: "Nový tvar ako šírka:výška, napríklad 9:16 alebo 4:5.",
      placeholder: "9:16",
    },
    fit: {
      label: "Prispôsobenie",
      description:
        "Ako vznikne nový tvar: orezať okraje, pridať rámik alebo roztiahnuť.",
      options: {
        crop: "Orezať okraje (stred zostane)",
        pad: "Pridať rámik",
        stretch: "Roztiahnuť",
      },
    },
    targetWidth: {
      label: "Výsledná šírka",
      description: "Presná šírka v pixeloch. Sama: výška sa riadi tvarom.",
    },
    targetHeight: {
      label: "Výsledná výška",
      description: "Presná výška v pixeloch. Sama: šírka sa riadi tvarom.",
    },
    background: {
      label: "Farba rámika",
      description:
        "Vyplní rámik pri fit pad: #rrggbb, #rrggbbaa alebo transparent.",
      placeholder: "#000000",
    },
    format: {
      label: "Formát súboru",
      description: "PNG zachová každý pixel. Súbory WebP sú oveľa menšie.",
      options: {
        png: "PNG",
        webp: "WebP",
      },
    },
    backButton: {
      label: "Späť",
    },
    submitButton: {
      label: "Orezať obrázok",
      loadingText: "Orezáva sa...",
    },
    response: {
      imageUrl: "Orezaný obrázok",
      width: "Šírka v pixeloch",
      height: "Výška v pixeloch",
      sourceWidth: "Pôvodná šírka",
      sourceHeight: "Pôvodná výška",
    },
    errors: {
      validation_failed: {
        title: "Skontroluj údaje",
        description:
          "Pridaj odkaz na obrázok. Rozmery sú celé pixely, pomer strán vyzerá ako 9:16.",
      },
      network_error: {
        title: "Chyba siete",
        description: "Server je nedostupný.",
      },
      unauthorized: {
        title: "Treba sa prihlásiť",
        description: "Prihlás sa, aby si mohol orezávať obrázky.",
      },
      forbidden: {
        title: "Nepovolené",
        description: "Na tento nástroj nemáš oprávnenie.",
      },
      not_found: {
        title: "Obrázok sa nenašiel",
        description: "Obrázok neexistuje alebo nie je tvoj.",
      },
      server_error: {
        title: "Chyba servera",
        description: "Pri orezávaní sa niečo pokazilo.",
      },
      unknown_error: {
        title: "Neznáma chyba",
        description: "Obrázok sa nepodarilo orezať.",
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
        "Obrázok sa nepodarilo otvoriť. Použi presnú imageUrl obrázka, ktorý si tu vytvoril alebo nahral.",
      imageNotStoredHere:
        "Obrázok sa nepodarilo otvoriť: v tomto chate nie je uložený súbor s takým ID. Tvoje obrázky uložené tu, od najnovšieho:\n{{files}}\nSkopíruj presne jednu z týchto ciest.",
      notAnImage:
        "Tento súbor nie je obrázok PNG, JPEG, WebP, GIF ani AVIF, alebo má viac ako {{megapixels}} megapixelov.",
      fileTooLarge: "Obrázok má viac ako {{limit}} MB.",
      badRatio:
        "{{ratio}} nie je pomer strán. Zapíš ho ako šírka:výška, napríklad 9:16.",
      boxIncomplete:
        "Výrez potrebuje cropWidth a cropHeight (x a y sú predvolene 0).",
      boxOutside:
        "Výrez presahuje okraj obrázka. Obrázok má {{width}} x {{height}} pixelov: x + cropWidth a y + cropHeight musia zostať vnútri.",
      ratioConflict:
        "targetWidth a targetHeight dávajú iný tvar ako aspectRatio. Pošli len jedno z nich alebo zhodné hodnoty.",
      tooLarge:
        "Výsledok by mal na jednej strane viac ako {{limit}} pixelov. Obrázok má {{width}} x {{height}} pixelov.",
      cropFailed: "Obrázok sa nepodarilo orezať. Skús to znova.",
      storeFailed: "Orezaný obrázok sa nepodarilo uložiť. Skús to znova.",
    },
    success: {
      title: "Obrázok orezaný",
      description: "Tvoj orezaný obrázok je hotový.",
    },
  },
  widget: {
    size: "{{width}} x {{height}} px",
    from: "z {{width}} x {{height}} px",
    free: "Zadarmo",
    download: "Stiahnuť",
    open: "Otvoriť v plnej veľkosti",
    cropping: "Orezávame tvoj obrázok...",
  },
};
