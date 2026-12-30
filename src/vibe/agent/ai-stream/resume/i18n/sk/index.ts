import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "AI",
  tags: {
    streaming: "Streamovanie",
  },
  get: {
    title: "Obnoviť inkognito odpoveď",
    titleShort: "Obnoviť odpoveď",
    description: "Načítať čakajúce inkognito správy dokončené počas odpojenia",
    container: {
      title: "Čakajúce doručenie",
      description: "Skontrolovať nedoručenú inkognito odpoveď v tomto vlákne",
    },
    threadId: {
      label: "ID vlákna",
      description: "ID inkognito vlákna na obnovenie",
    },
    onlySettled: {
      label: "Iba hotová odpoveď",
      description: "Kým odpoveď ešte beží, vráti len jej stav bez správ",
    },
    response: {
      deliveryId: "ID doručenia",
      streamingState: "Stav streamu",
      messages: "Doručené správy",
    },
    errors: {
      validation: {
        title: "Chyba validácie",
        description: "Neplatné údaje žiadosti o obnovenie",
      },
      network: {
        title: "Chyba siete",
        description: "Nepodarilo sa pripojiť k serveru",
      },
      unauthorized: {
        title: "Neautorizované",
        description: "Na obnovenie odpovede sa vyžaduje prihlásenie",
      },
      forbidden: {
        title: "Zakázané",
        description: "Môžete obnoviť iba vlastné inkognito vlákna",
      },
      notFound: {
        title: "Nenájdené",
        description: "Nenašlo sa žiadne čakajúce doručenie",
      },
      server: {
        title: "Chyba servera",
        description: "Nepodarilo sa načítať čakajúce doručenie",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Vyskytla sa neočakávaná chyba",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny",
      },
      conflict: {
        title: "Konflikt",
        description: "Pri obnovení nastal konflikt",
      },
    },
    success: {
      title: "Doručenie načítané",
      description: "Stav čakajúcej inkognito odpovede bol načítaný",
    },
  },
  post: {
    title: "Potvrdiť inkognito doručenie",
    titleShort: "Potvrdiť doručenie",
    description:
      "Potvrdiť prijatie doručenej inkognito odpovede a vymazať ju zo servera",
    container: {
      title: "Potvrdiť doručenie",
      description: "Vymazať doručenú inkognito odpoveď po lokálnom uložení",
    },
    threadId: {
      label: "ID vlákna",
      description: "ID inkognito vlákna",
    },
    deliveryId: {
      label: "ID doručenia",
      description: "Voliteľné ID doručenia na potvrdenie",
    },
    response: {
      acknowledged: "Či bolo čakajúce doručenie vymazané",
    },
    errors: {
      validation: {
        title: "Chyba validácie",
        description: "Neplatné údaje potvrdenia",
      },
      network: {
        title: "Chyba siete",
        description: "Nepodarilo sa pripojiť k serveru",
      },
      unauthorized: {
        title: "Neautorizované",
        description: "Na potvrdenie doručenia sa vyžaduje prihlásenie",
      },
      forbidden: {
        title: "Zakázané",
        description: "Môžete potvrdiť iba vlastné inkognito doručenia",
      },
      notFound: {
        title: "Nenájdené",
        description: "Nenašlo sa žiadne čakajúce doručenie",
      },
      server: {
        title: "Chyba servera",
        description: "Nepodarilo sa potvrdiť doručenie",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Vyskytla sa neočakávaná chyba",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny",
      },
      conflict: {
        title: "Konflikt",
        description: "Pri potvrdení nastal konflikt",
      },
    },
    success: {
      title: "Doručenie potvrdené",
      description: "Prijatie inkognito odpovede bolo potvrdené",
    },
  },
};
