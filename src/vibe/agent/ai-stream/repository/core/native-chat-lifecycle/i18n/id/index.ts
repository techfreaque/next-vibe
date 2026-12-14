import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  steerUnknown:
    "Agen lokal mungkin sudah menerima pesan ini. Periksa chat sebelum mengirimnya lagi.",
  steerUnavailable:
    "Agen lokal belum bisa menerima pesan ini. Tunggu sampai jawabannya selesai.",
  steerConflict: "ID ini sudah digunakan untuk pesan lain.",
  cancelUnknown:
    "Agen lokal mungkin sudah menerima permintaan untuk berhenti. Periksa chat sebelum mencoba lagi.",
  cancelUnavailable:
    "Agen lokal tidak dapat dihubungi untuk menghentikan jawaban.",
  lost: "Sambungan ke agen lokal terputus. Bagian jawaban yang sudah dibuat telah disimpan.",
};
