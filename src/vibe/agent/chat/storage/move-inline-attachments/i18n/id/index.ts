import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Pindahkan lampiran yang tertanam di chat",
  description:
    "Pindahkan file yang tertanam di pesan lama ke penyimpanan file chat secara bertahap.",
  failed: "Kelompok lampiran ini tidak dapat diperiksa.",
  complete: "Pemrosesan kelompok lampiran selesai.",
  dryRun: "Simulasi",
  dryRunHelp:
    "Membaca dan memeriksa setiap file tanpa menyimpan atau mengubah apa pun.",
  afterId: "Mulai setelah ID pesan ini",
  afterIdHelp:
    "Tempel penanda dari kelompok sebelumnya untuk melanjutkan. Kosongkan untuk kelompok pertama.",
  scanLimit: "Pesan yang diperiksa per kelompok",
  scanned: "Pesan yang diperiksa",
  matched: "Pesan dengan file tertanam",
  encodedBytes: "Bita terenkode",
  moved: "Pesan dengan file yang dipindahkan",
  files: "File yang bisa dipindahkan",
  fileBytes: "Ukuran file ini dalam bita",
  undecodable: "Dibiarkan: tidak terbaca",
  wrongType: "Dibiarkan: isi tidak cocok dengan jenisnya",
  changedMeanwhile: "Pesan yang berubah atau dihapus sementara itu",
  failedMessages: "Pesan yang gagal",
  walBytes: "Log basis data yang ditulis, dalam bita",
  stopped: "Berhenti lebih awal karena",
  nextCursor: "Penanda untuk melanjutkan",
};
