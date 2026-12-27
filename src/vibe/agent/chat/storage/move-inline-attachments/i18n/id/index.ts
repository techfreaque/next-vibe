import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Pindahkan lampiran yang tertanam di chat",
  description: "Pindahkan file yang tertanam di pesan lama ke penyimpanan file chat secara bertahap.",
  failed: "Kelompok lampiran ini tidak dapat diperiksa.",
  complete: "Pemrosesan kelompok lampiran selesai.",
  dryRun: "Simulasi",
  dryRunHelp: "Hitung pesan yang cocok dan bita terenkode tanpa membaca atau memindahkan file.",
  afterId: "Mulai setelah ID pesan ini",
  afterIdHelp: "Tempel penanda dari kelompok sebelumnya untuk melanjutkan. Kosongkan untuk kelompok pertama.",
  scanLimit: "Pesan yang diperiksa per kelompok",
  scanned: "Pesan yang diperiksa",
  matched: "Pesan dengan file tertanam",
  encodedBytes: "Bita terenkode",
  moved: "Pesan dengan file yang dipindahkan",
  skipped: "Pesan yang dilewati",
  nextCursor: "Penanda untuk melanjutkan",
};
