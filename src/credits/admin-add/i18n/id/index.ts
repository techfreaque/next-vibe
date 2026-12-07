import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  grantRange: "Masukkan bilangan bulat dari 1 hingga 10.000.",
  invalidSelection: "Pilihan telah berubah. Tinjau lagi.",
  unavailable: "Tindakan ini tidak dapat diperiksa. Coba lagi.",
  reviewAmountLabel: "Jumlah",
  reviewAmountValue: "+{{amount}} kredit",
  reviewBalanceLabel: "Saldo",
  reviewBalanceTransition:
    "{{before}} → {{after}} kredit · Kredit bonus tidak kedaluwarsa",
  reviewBalanceNoExpiry: "Kredit bonus tidak kedaluwarsa",
};
