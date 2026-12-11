import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    requisitionStatus: {
      submitted: "Czeka na akceptację",
      approved: "Zaakceptowane",
      rejected: "Odrzucone",
      sourcing: "Zbieramy oferty",
      ordered: "Zamówione",
      cancelled: "Anulowane",
    },
    requisitionDecision: {
      approve: "Zaakceptuj",
      reject: "Odrzuć",
      cancel: "Wycofaj zapotrzebowanie",
    },
    convertTarget: {
      order: "Zamówienie zakupu",
      rfq: "Zapytanie ofertowe",
    },
    rfqStatus: {
      open: "Otwarte",
      awarded: "Rozstrzygnięte",
      cancelled: "Anulowane",
    },
    rfqVendorStatus: {
      invited: "Zaproszony",
      quoted: "Oferta złożona",
      declined: "Odmówił",
    },
    vendorRating: {
      good: "Dobry",
      watch: "Do obserwacji",
      atRisk: "Zagrożony",
      noData: "Za mało danych",
    },
  },
};
