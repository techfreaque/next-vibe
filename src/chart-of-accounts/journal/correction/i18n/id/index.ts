import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  action: "Perbaiki",
  reverseOnly: "Batalkan saja",
  hintTitle: "Jumlah atau akun salah?",
  hint: "Perbaiki entri: yang lama dibatalkan dan yang benar dibukukan dalam satu langkah.",
  corrected: "Dikoreksi",
  corrects: "Menggantikan",
  correctedBy: "Digantikan oleh",
  previousAmount: "Sebelumnya {{amount}}",
  errors: {
    notFound: "Entri ini tidak ditemukan.",
    alreadyCorrected:
      "Entri ini sudah diperbaiki dengan {{number}}. Perbaiki yang itu.",
    ownedElsewhere:
      "Entri ini berasal dari tempat lain, misalnya faktur, bank, atau pinjaman. Ubah di sana.",
  },
};
