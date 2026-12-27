import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    voices: "Hlasy",
    voiceClone: "Klonovanie hlasu",
  },

  list: {
    title: "Moje hlasy",
    titleShort: "Moje hlasy",
    description:
      "Tvoje naklonované hlasy. Každý prečíta akýkoľvek text hlasom zo svojej referenčnej nahrávky. ID hlasu použi ako customVoiceId v prevode textu na reč.",
    response: {
      consent: "Súhlas",
      voices: "Hlasy",
      readAloudVoiceId: "Hlas na čítanie odpovedí v chate",
      creditsPer1000Characters: "Kredity za 1 000 znakov",
    },
    success: {
      title: "Hlasy načítané",
      description: "Tvoje uložené hlasy",
    },
  },

  upload: {
    title: "Naklonovať hlas",
    titleShort: "Naklonovať hlas",
    description:
      "Ulož si hlas z nahrávky dlhej 5 až 90 sekúnd (nahranie alebo príloha z chatu/cesta v Cortexe). Súhlas musí raz potvrdiť človek, AI to za neho urobiť nemôže.",
    fields: {
      name: {
        label: "Názov hlasu",
        description: "Pod týmto názvom uvidíš hlas vo svojich zoznamoch.",
        placeholder: "Môj rozprávačský hlas",
      },
      fileUrl: {
        label: "Cesta alebo URL zvukového súboru",
        description:
          "URL prílohy z chatu alebo cesta v Cortexe (/uploads/..., /gens/..., /documents/...). 5 až 90 sekúnd, MP3, WAV, M4A, OGG, WebM alebo FLAC, najviac 10 MB.",
        placeholder: "/uploads/audio/clip.mp3",
      },
      fileUpload: {
        title: "Referenčná nahrávka",
        description: "MP3, WAV, M4A, OGG, WebM alebo FLAC, najviac 10 MB.",
      },
      files: {
        label: "Zvuková nahrávka",
        description:
          "Jeden človek, ktorý hovorí zreteľne, bez hudby. Najlepšie 10 až 30 sekúnd.",
      },
      sampleSeconds: {
        label: "Dĺžka nahrávky (sekundy)",
        description: "Zmeraná v tvojom prehliadači pred nahratím.",
      },
      consent: {
        label: "Potvrdzujem súhlas s použitím hlasu",
        description:
          "Povinné pred prvým nahratím: hlas je tvoj alebo máš výslovné povolenie človeka, ktorý hovorí.",
      },
    },
    response: {
      id: "ID hlasu",
      customVoiceId: "ID vlastného hlasu",
      name: "Názov hlasu",
      sampleSeconds: "Dĺžka nahrávky (sekundy)",
      consentRequired: "Vyžaduje sa súhlas",
      consentUrl: "URL hlasového štúdia",
      message: "Správa",
      pendingName: "Čakajúci názov hlasu",
      pendingFileUrl: "Čakajúci zvukový súbor",
      pendingTranscript: "Čakajúci prepis",
    },
    success: {
      title: "Hlas uložený",
      description:
        "Vyber si ho v hlasovom štúdiu alebo na čítanie odpovedí v chate.",
    },
  },

  update: {
    title: "Upraviť hlas",
    titleShort: "Upraviť hlas",
    description:
      "Premenuj niektorý zo svojich hlasov alebo ho vyber na čítanie odpovedí v chate nahlas.",
    fields: {
      id: {
        label: "ID hlasu",
        description: "Hlas, ktorý chceš zmeniť.",
      },
      name: {
        label: "Názov hlasu",
        description: "Nový názov hlasu.",
      },
      readAloud: {
        label: "Čítať odpovede v chate týmto hlasom",
        description: "Tvoje odpovede v chate môže čítať iba jeden hlas.",
      },
    },
    response: {
      message: "Výsledok",
    },
    success: {
      title: "Hlas upravený",
      description: "Zmena je uložená.",
    },
    saved: "Hlas upravený.",
  },

  remove: {
    title: "Vymazať hlas",
    titleShort: "Vymazať hlas",
    description:
      "Natrvalo vymaže hlas aj jeho referenčnú nahrávku. Zvuk, ktorý si už vytvoril, zostane.",
    fields: {
      id: {
        label: "ID hlasu",
        description: "Hlas, ktorý chceš vymazať.",
      },
    },
    response: {
      message: "Výsledok",
    },
    success: {
      title: "Hlas vymazaný",
      description: "Hlas aj jeho nahrávka sú preč.",
    },
    deleted: "Hlas vymazaný.",
  },

  block: {
    title: "Zablokovať hlas",
    titleShort: "Zablokovať hlas",
    description:
      "Len pre adminov. Zablokovaný hlas už nemôže hovoriť a jeho vlastník vidí prečo.",
    fields: {
      id: {
        label: "ID hlasu",
        description: "Hlas, ktorý chceš zablokovať alebo odblokovať.",
      },
      blocked: {
        label: "Zablokovaný",
        description: "Zapnuté hlas zablokuje, vypnuté blokovanie zruší.",
      },
      reason: {
        label: "Dôvod",
        description: "Zobrazí sa vlastníkovi hlasu.",
        placeholder: "Nahlásené ako vydávanie sa za inú osobu",
      },
    },
    response: {
      message: "Výsledok",
    },
    success: {
      title: "Blokovanie uložené",
      description: "Stav blokovania je aktualizovaný.",
    },
    blockedDone: "Hlas zablokovaný.",
    unblockedDone: "Blokovanie zrušené.",
  },

  consent: {
    title: "Pred tvojím prvým hlasom",
    text: "Tento hlas je môj alebo mi osoba, ktorej patrí, dala výslovné povolenie ho naklonovať. Nepoužijem ho na to, aby som sa za niekoho vydával, niekoho klamal alebo obťažoval. unbottled.ai uloží toto potvrdenie spolu s časom, mojím účtom a IP adresou a môže zablokovať hlasy, ktoré sa zneužívajú.",
    accept: "Potvrdzujem",
    confirmAndClone: "Potvrdiť a naklonovať hlas",
    cloneNow: "Naklonovať hlas",
    readyTitle: "Pripravené na klonovanie hlasu",
    aiMessage:
      "Súhlas s klonovaním hlasu sa vyžaduje raz a musí ho potvrdiť používateľ. V chate sa teraz zobrazila karta súhlasu, aby mohol jedným kliknutím potvrdiť a klonovanie sa hneď dokončí. Nikdy nepotvrdzuj súhlas za používateľa a nehovor mu, aby súbor stiahol a znova nahral. Hlasy môže spravovať aj na {{url}}.",
  },

  errors: {
    validation: {
      title: "Skontroluj zadané údaje",
      description: "Niektoré polia chýbajú alebo sú neplatné.",
    },
    unauthorized: {
      title: "Prihlás sa a používaj svoje hlasy",
      description: "Na klonovanie hlasu potrebuješ účet.",
    },
    forbidden: {
      title: "Nepovolené",
      description: "Tento hlas nemôžeš meniť.",
    },
    notFound: {
      title: "Hlas sa nenašiel",
      description: "Bol vymazaný alebo patrí niekomu inému.",
    },
    server: {
      title: "Chyba na našej strane",
      description: "Skús to znova o chvíľu.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Skús to znova o chvíľu.",
    },
    network: {
      title: "Bez pripojenia",
      description: "Skontroluj pripojenie a skús to znova.",
    },
    conflict: {
      title: "Už existuje",
      description: "Táto zmena je v rozpore s tvojimi uloženými hlasmi.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv zmeny ulož alebo zahoď.",
    },
    consentRequired:
      "Najprv potvrď súhlas: hlas je tvoj alebo máš povolenie človeka, ktorý hovorí.",
    consentRequiredWithLink:
      "Pred klonovaním hlasu cez CLI alebo MCP potvrď raz súhlas s klonovaním hlasu na {{url}}.",
    fileMissing: "Vyber zvukovú nahrávku.",
    fileNotFound:
      "Zvukový súbor sa nenašiel alebo k nemu nemáš prístup. Použi súbor zo svojho chatu alebo vlastnú cestu v Cortexe (/uploads/..., /gens/..., /documents/...). Odkazy na iné stránky tu nefungujú.",
    fileTooLarge: "Nahrávka má viac ako 10 MB.",
    fileTooSmall: "Súbor je príliš malý na to, aby obsahoval hlas.",
    unsupportedType:
      "Tento typ súboru nie je podporovaný. Použi MP3, WAV, M4A, OGG, WebM alebo FLAC.",
    clipTooShort:
      "Nahrávka má {{length}} s. Na vytvorenie hlasu treba aspoň {{seconds}} s reči. Použi dlhšiu nahrávku tej istej osoby.",
    tooShort: "Nahrávka je kratšia ako {{seconds}} s.",
    tooLong: "Nahrávka je dlhšia ako {{seconds}} s.",
    limitReached: "Máš {{max}} hlasov, čo je maximum. Najprv jeden vymaž.",
    uploadFailed: "Nahrávku sa nepodarilo uložiť. Skús to znova.",
    blocked: "Tento hlas je zablokovaný: {{reason}}",
    blockedNoReason: "Tento hlas bol zablokovaný pre zneužitie.",
    sampleMissing: "Referenčná nahrávka tohto hlasu chýba. Nahraj ju znova.",
  },

  recording: {
    start: "Nahrať",
    again: "Nahrať znova",
    active: "Prebieha nahrávanie",
    elapsed: "{{seconds}} / {{max}} s",
    stop: "Zastaviť",
    discard: "Zahodiť",
    preparing: "Nahrávka sa pripravuje…",
    failed: "Nahrávku sa nepodarilo pripraviť. Skús to znova.",
  },
  widget: {
    transcript: "Prepis",
    loading: "Načítavam tvoje hlasy",
    loadFailed: "Tvoje hlasy sa nepodarilo načítať.",
    retry: "Skúsiť znova",
    back: "Späť",
    signIn: "Prihlás sa a naklonuj hlas",
    signInHint:
      "Na klonovanie hlasu potrebuješ účet, aby mal každý hlas overeného vlastníka.",
    emptyTitle: "Zatiaľ žiadne hlasy",
    emptyHint:
      "Nahraj 10 až 30 sekúnd, v ktorých hovorí jeden človek. Potom môže tým hlasom zaznieť akýkoľvek text.",
    addVoice: "Pridať hlas",
    cloneThisVoice: "Naklonovať tento hlas",
    measuring: "Meriam nahrávku",
    duration: "{{seconds}} s",
    durationUnknown: "Dĺžku sa nepodarilo zistiť. Použi MP3 alebo WAV.",
    save: "Uložiť hlas",
    saving: "Ukladám",
    cancel: "Zrušiť",
    price: "{{credits}} kreditov za 1 000 znakov",
    seconds: "Nahrávka {{seconds}} s",
    created: "Pridaný {{date}}",
    blockedBadge: "Zablokovaný",
    readAloudBadge: "Číta odpovede v chate",
    useForReadAloud: "Čítať odpovede v chate",
    stopReadAloud: "Prestať čítať odpovede",
    delete: "Vymazať",
    deleteTitle: "Vymazať {{name}}?",
    deleteDescription:
      "Hlas aj jeho referenčná nahrávka sa natrvalo vymažú. Zvuk, ktorý si už vytvoril, zostane.",
    deleteConfirm: "Vymazať hlas",
    voiceId: "ID hlasu: {{id}}",
    count: "{{count}} z {{max}} hlasov",
    consentAccepted: "Súhlas potvrdený {{date}}",
  },

  picker: {
    label: "Tvoje hlasy",
    none: "Žiadny naklonovaný hlas",
    manage: "Spravovať moje hlasy",
    hide: "Skryť moje hlasy",
    hint: "Naklonuj hlas z krátkej nahrávky a potom si ho vyber tu.",
  },
};
