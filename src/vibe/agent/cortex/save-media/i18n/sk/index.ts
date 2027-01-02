import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Uložiť médiá do Cortexu",
    titleShort: "Uložiť do Cortexu",
    description:
      "Nechaj si obrázok, video alebo nahrávku natrvalo, aj keď vymažeš chat, z ktorého pochádza.",
    aiDescription:
      "Natrvalo si ponechá vygenerovaný alebo nahraný súbor. /gens/ a /uploads/ sú automatické zbierky naviazané na chaty: keď zmažeš chat, zmažú sa aj jeho médiá. Tento nástroj uloží nezávislú kópiu súboru a zapíše súbor Cortexu, ktorý ju zobrazuje (predvolený priečinok /documents/media/). Neskoršie zmazanie chatu sa kópie nedotkne. Odovzdaj source: cestu /gens/ alebo /uploads/ z cortex-list alebo presnú URL uloženého súboru (imageUrl, audioUrl, videoUrl), ktorý tu vznikol alebo bol nahraný. Voliteľne path: kam pôjde súbor Cortexu, pod /documents/ alebo /memories/, s koncovkou .md. Voliteľne title. V inkognito chatoch nedostupné. Vracia path, link (vlož ho do poznámky, ktorá na súbor ukazuje; platí aj po presunutí či premenovaní) a mediaUrl (mediaUrl použi ako vstup pre ďalšie mediálne nástroje). Cesty k súborom kopíruj znak po znaku z imageUrl, videoUrl, audioUrl alebo fileUrl, ktorú si dostal; ID súboru nikdy nepíš ani neskladaj z pamäti. Kópiu odstrániš pomocou jej cesty v Cortexe. Najprv ju môžeš skontrolovať cez cortex-preview s change=delete.",
    dynamicTitle: "Uložené do {{path}}",
    status: {
      loading: "Ukladám...",
      done: "Uložené",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      source: {
        label: "Súbor na uloženie",
        description:
          "Cesta /gens/ alebo /uploads/ alebo uložená URL niektorého z tvojich súborov",
        placeholder: "/gens/images/2026-12/red-fox-...md",
      },
      path: {
        label: "Uložiť ako",
        description:
          "Súbor Cortexu pod /documents/ alebo /memories/. Prázdne: /documents/media/<name>.md",
        placeholder: "/documents/media/red-fox.md",
      },
      title: {
        label: "Názov",
        description:
          "Nadpis súboru Cortexu. Prázdne: prompt alebo názov súboru",
      },
    },
    submitButton: {
      label: "Uložiť do Cortexu",
      loadingText: "Ukladám...",
    },
    response: {
      path: { content: "Cesta v Cortexe" },
      link: { content: "Odkaz do poznámok" },
      mediaUrl: { content: "Adresa média" },
      mimeType: { content: "Typ" },
      size: { text: "Veľkosť" },
    },
    errors: {
      validation: {
        title: "Skontroluj vstup",
        description:
          "Zadaj cestu /gens/ alebo /uploads/ alebo URL uloženého súboru",
      },
      network: { title: "Offline", description: "Server je nedostupný" },
      unauthorized: {
        title: "Nie si prihlásený",
        description: "Najprv sa prihlás",
      },
      forbidden: {
        title: "Nepovolené",
        description: "Tento súbor sa nedá uložiť do tvojho Cortexu",
      },
      notFound: {
        title: "Súbor sa nenašiel",
        description: "Súbor neexistuje alebo nie je tvoj",
      },
      server: { title: "Chyba servera", description: "Uloženie zlyhalo" },
      unknown: { title: "Chyba", description: "Niečo sa pokazilo" },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Najprv ulož alebo zahoď zmeny",
      },
      conflict: {
        title: "Názov je obsadený",
        description: "Súbor Cortexu s touto cestou už existuje",
      },
      sourceNotFound:
        "Súbor sa nenašiel. Použi cestu /gens/ alebo /uploads/ z cortex-list alebo presnú URL súboru, ktorý si vytvoril alebo nahral.",
      incognito:
        "Médiá z inkognito sa nikdy neukladajú do tvojho účtu. Otvor súbor v bežnom chate, ak si ho chceš ponechať.",
      tooLarge: "Súbor má viac ako {{limit}} MB.",
      destinationNotWritable:
        "Ulož súbor pod /documents/ alebo /memories/, napríklad /documents/media/name.md.",
      destinationExists:
        "{{path}} už existuje. Vyber inú cestu alebo nechaj pole prázdne.",
      storeFailed: "Kópiu sa nepodarilo uložiť. Skús to znova.",
    },
    success: {
      title: "Uložené do Cortexu",
      description: "Súbor zostane, aj keď jeho chat zmažeš",
    },
    widget: {
      deleteHint:
        "Kópiu odstrániš pomocou jej cesty v Cortexe. Najprv ju môžeš skontrolovať cez cortex-preview s change=delete.",
      keptHint:
        "Táto kópia je tvoja: zmazanie chatu, z ktorého pochádza, ju neodstráni.",
      open: "Otvoriť v Cortexe",
    },
  },
};
