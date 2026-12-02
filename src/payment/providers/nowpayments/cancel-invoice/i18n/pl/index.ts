import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Anuluj fakturę kryptowalutową",
  action: "Anuluj fakturę",
  description:
    "Faktura wygaśnie w aplikacji. NOWPayments nadal może przyjąć wpłatę przez pierwotny link. Jeśli wpłata dotrze po anulowaniu, trzeba będzie sprawdzić możliwość zwrotu.",
  transactionId: "Identyfikator transakcji",
  userId: "Identyfikator konta",
  success: "Faktura anulowana w aplikacji",
  error: "Nie udało się anulować faktury",
  unavailable:
    "Można anulować tylko oczekujące, nieopłacone faktury NOWPayments.",
  adminRequired: "Tę fakturę może anulować tylko administrator.",
  retry: "Spróbuj ponownie za chwilę.",
  refundReview:
    "Wpłynęła spóźniona wpłata w kryptowalucie. Sprawdź z NOWPayments możliwość zwrotu.",
};
