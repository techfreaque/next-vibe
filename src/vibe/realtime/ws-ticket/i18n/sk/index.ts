import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    realtime: "Reálny čas",
  },
  wsTicket: {
    post: {
      title: "Tiket WebSocket",
      titleShort: "Tiket WS",
      description:
        "Vydá jednorazový tiket platný 60 sekúnd, vďaka ktorému tento prehliadač otvorí spojenie v reálnom čase, keď jeho požiadavka nenesie cookies.",
      reason: {
        label: "Dôvod",
        description: "Prečo stránka žiada tiket",
      },
      ticket: {
        label: "Tiket",
        description: "Jednorazové oprávnenie pre adresu socketu",
      },
      expiresInSeconds: {
        label: "Platný (sekundy)",
        description: "Sekundy do vypršania tiketu",
      },
      errors: {
        validation: {
          title: "Chyba validácie",
          description: "Požiadavka je neplatná",
        },
        unauthorized: {
          title: "Neautorizované",
          description: "Vyžaduje sa prihlásenie",
        },
        internal: {
          title: "Chyba tiketu",
          description: "Tiket sa nepodarilo vydať",
        },
        forbidden: {
          title: "Zakázané",
          description: "Tiket si nemôžeš vyžiadať",
        },
        notFound: {
          title: "Nenájdené",
          description: "Nenájdené",
        },
        network: {
          title: "Chyba siete",
          description: "Koncový bod tiketov je nedostupný",
        },
        unknown: {
          title: "Neznáma chyba",
          description: "Nastala neočakávaná chyba",
        },
        unsaved: {
          title: "Neuložené zmeny",
          description: "Sú tu neuložené zmeny",
        },
        conflict: {
          title: "Konflikt",
          description: "Zistil sa konflikt",
        },
      },
      success: {
        title: "Tiket vydaný",
        description: "Tiket socketu je pripravený na jedno pripojenie",
      },
    },
  },
};
