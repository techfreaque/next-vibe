import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "AI",
  tags: {
    uploads: "Nahrávanie",
  },
  start: {
    title: "Spustiť veľké nahrávanie",
    description:
      "Nahrá video alebo audio, ktoré je na jednu správu príliš veľké.",
    container: {
      title: "Spustiť veľké nahrávanie",
      description:
        "Nahrá video alebo audio, ktoré je na jednu správu príliš veľké.",
    },
    threadId: {
      label: "ID chatu",
      description: "Chat, do ktorého súbor patrí.",
    },
    rootFolderId: {
      label: "Hlavný priečinok",
      description:
        "Priečinok chatu. Súbory z režimu inkognito patria tomuto prehliadaču.",
    },
    filename: {
      label: "Názov súboru",
      description: "Názov vybraného súboru.",
    },
    mimeType: {
      label: "Typ súboru",
      description: "MIME typ súboru.",
      validation: "Veľké nahrávanie je len pre video a audio súbory.",
    },
    size: {
      label: "Veľkosť v bajtoch",
      description: "Presná veľkosť súboru.",
      validation: "Súbor prekračuje limit nahrávania.",
    },
    response: {
      uploadToken: "Token nahrávania",
      partSize: "Bajtov na časť",
      partCount: "Počet častí",
    },
    success: {
      title: "Nahrávanie spustené",
      description: "Teraz pošli časti.",
    },
    errors: {
      validation: {
        title: "Neplatné nahrávanie",
        description: "Skontroluj súbor a skús to znova.",
      },
      network: {
        title: "Spojenie sa prerušilo",
        description: "Nahrávanie sa prerušilo. Skús to znova.",
      },
      unauthorized: {
        title: "Nie si prihlásený",
        description: "Prihlás sa alebo obnov stránku a skús to znova.",
      },
      forbidden: {
        title: "Nepovolené",
        description: "Toto nahrávanie patrí niekomu inému.",
      },
      notFound: {
        title: "Nahrávanie sa nenašlo",
        description: "Začni nahrávanie odznova.",
      },
      server: {
        title: "Nahrávanie zlyhalo",
        description: "Úložisko súbor neprijalo. Skús to znova.",
      },
      unknown: {
        title: "Nahrávanie zlyhalo",
        description: "Niečo sa pokazilo. Skús to znova.",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Najprv nahrávanie dokonči alebo zruš.",
      },
      conflict: {
        title: "Konflikt nahrávania",
        description: "Toto nahrávanie je už dokončené. Začni nové.",
      },
    },
  },
  part: {
    title: "Nahrať časť",
    description: "Uloží jednu časť veľkého súboru.",
    container: {
      title: "Nahrať časť",
      description: "Uloží jednu časť veľkého súboru.",
    },
    uploadToken: {
      label: "Token nahrávania",
      description: "Podpísaný token z prvého kroku.",
    },
    partNumber: {
      label: "Číslo časti",
      description: "Poradie tejto časti, od 1.",
    },
    chunk: {
      label: "Dáta časti",
      description: "Bajty tejto časti.",
      validation: "Časť je prázdna alebo väčšia, ako je povolené.",
    },
    response: {
      etag: "Kontrolný súčet časti",
    },
    success: {
      title: "Časť uložená",
      description: "Časť uložená.",
    },
    errors: {
      validation: {
        title: "Neplatné nahrávanie",
        description: "Skontroluj súbor a skús to znova.",
      },
      network: {
        title: "Spojenie sa prerušilo",
        description: "Nahrávanie sa prerušilo. Skús to znova.",
      },
      unauthorized: {
        title: "Nie si prihlásený",
        description: "Prihlás sa alebo obnov stránku a skús to znova.",
      },
      forbidden: {
        title: "Nepovolené",
        description: "Toto nahrávanie patrí niekomu inému.",
      },
      notFound: {
        title: "Nahrávanie sa nenašlo",
        description: "Začni nahrávanie odznova.",
      },
      server: {
        title: "Nahrávanie zlyhalo",
        description: "Úložisko súbor neprijalo. Skús to znova.",
      },
      unknown: {
        title: "Nahrávanie zlyhalo",
        description: "Niečo sa pokazilo. Skús to znova.",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Najprv nahrávanie dokonči alebo zruš.",
      },
      conflict: {
        title: "Konflikt nahrávania",
        description: "Toto nahrávanie je už dokončené. Začni nové.",
      },
    },
  },
  complete: {
    title: "Dokončiť veľké nahrávanie",
    description: "Spojí časti do jedného uloženého súboru.",
    container: {
      title: "Dokončiť veľké nahrávanie",
      description: "Spojí časti do jedného uloženého súboru.",
    },
    uploadToken: {
      label: "Token nahrávania",
      description: "Podpísaný token z prvého kroku.",
    },
    parts: {
      label: "Časti",
      description: "Každé číslo časti s jej kontrolným súčtom.",
    },
    response: {
      fileUrl: "Odkaz na súbor",
      fileId: "ID súboru",
      filename: "Názov súboru",
      mimeType: "Typ súboru",
      size: "Veľkosť v bajtoch",
    },
    success: {
      title: "Nahrávanie dokončené",
      description: "Súbor môžeš priložiť.",
    },
    errors: {
      validation: {
        title: "Neplatné nahrávanie",
        description: "Skontroluj súbor a skús to znova.",
      },
      network: {
        title: "Spojenie sa prerušilo",
        description: "Nahrávanie sa prerušilo. Skús to znova.",
      },
      unauthorized: {
        title: "Nie si prihlásený",
        description: "Prihlás sa alebo obnov stránku a skús to znova.",
      },
      forbidden: {
        title: "Nepovolené",
        description: "Toto nahrávanie patrí niekomu inému.",
      },
      notFound: {
        title: "Nahrávanie sa nenašlo",
        description: "Začni nahrávanie odznova.",
      },
      server: {
        title: "Nahrávanie zlyhalo",
        description: "Úložisko súbor neprijalo. Skús to znova.",
      },
      unknown: {
        title: "Nahrávanie zlyhalo",
        description: "Niečo sa pokazilo. Skús to znova.",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Najprv nahrávanie dokonči alebo zruš.",
      },
      conflict: {
        title: "Konflikt nahrávania",
        description: "Toto nahrávanie je už dokončené. Začni nové.",
      },
    },
  },
  errors: {
    fileTypeNotAllowed: "Súbor typu {{fileType}} sa nedá priložiť.",
    storageFailed: "Úložisko súbor neprijalo. Skús to znova.",
    partMismatch:
      "Časť súboru prišla s nesprávnou veľkosťou. Pošli súbor znova.",
    partsIncomplete: "Neprišli všetky časti súboru. Pošli súbor znova.",
    sessionExpired: "Toto nahrávanie vypršalo. Pošli súbor znova.",
    sessionInvalid: "Toto nahrávanie je neplatné. Pošli súbor znova.",
    uploadInterrupted:
      "Nahrávanie súboru sa nedokončilo. Skontroluj pripojenie a odošli znova.",
  },
};
