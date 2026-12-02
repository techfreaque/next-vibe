import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Zrušiť faktúru za platbu kryptomenou",
  action: "Zrušiť faktúru",
  description:
    "Faktúra v aplikácii vyprší. NOWPayments môže cez pôvodný odkaz stále prijať platbu. Ak platba príde po zrušení, treba preveriť možnosť jej vrátenia.",
  transactionId: "ID transakcie",
  userId: "ID účtu",
  success: "Faktúra bola v aplikácii zrušená",
  error: "Faktúru sa nepodarilo zrušiť",
  unavailable: "Zrušiť možno iba čakajúce a neuhradené faktúry NOWPayments.",
  adminRequired: "Túto faktúru môže zrušiť iba správca.",
  retry: "Skús to znova o chvíľu.",
  refundReview:
    "Prišla oneskorená platba kryptomenou. Over v NOWPayments, či ju možno vrátiť.",
};
