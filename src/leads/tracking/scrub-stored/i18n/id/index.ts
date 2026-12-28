import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Bersihkan log tersimpan",
  description:
    "Menghapus teks yang diketik, token, dan kredensial dari baris error dan tautan lead yang tersimpan sebelum filter log mengenalinya. Hanya menampilkan jumlah.",
  failed: "Baris tersimpan tidak dapat dibersihkan.",
  complete: "Kelompok selesai.",
  part: "Yang dibersihkan",
  errorRows: "Baris error",
  leadLinks: "Tautan lead",
  dryRun: "Simulasi",
  dryRunHelp: "Menghitung apa yang akan berubah tanpa mengubah apa pun.",
  cursor: "Lanjutkan dari",
  cursorHelp:
    "Tempel penanda dari kelompok terakhir. Kosongkan untuk kelompok pertama.",
  scanLimit: "Baris per kelompok",
  checked: "Baris yang diperiksa",
  typedValues: "Baris dengan teks yang dikutip oleh error",
  links: "Baris dengan tautan pribadi atau kredensial",
  changed: "Baris yang dibersihkan",
  changedMeanwhile: "Baris yang berubah atau dihapus sementara itu",
  failedRows: "Baris yang gagal",
  stopped: "Berhenti lebih awal karena",
  nextCursor: "Penanda untuk melanjutkan",
};
