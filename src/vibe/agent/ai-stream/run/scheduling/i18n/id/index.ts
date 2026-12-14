import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Agen latar belakang",
  description:
    "Pilih percakapan utama, jadwalkan perintah berulang, atau antrekan tugas terdaftar.",
  setup: "Konfigurasi",
  setupDescription: "Isi kolom action dengan main, schedule, atau job.",
  threadId: "ID percakapan",
  scheduleId: "ID jadwal",
  executionId: "ID eksekusi",
  failure: "Penyiapan gagal",
  failureDescription:
    "Periksa konfigurasi dan akses ke percakapan yang dipilih.",
  saved: "Tersimpan",
  savedDescription: "Konfigurasi agen latar belakang sudah tersimpan.",
} satisfies typeof enTranslations;
