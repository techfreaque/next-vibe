import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  displayValue: "{{label}} · {{value}}",
  title: "Status partisi galat",
  description:
    "Menampilkan jumlah grup log yang belum terselesaikan per partisi dan commit yang siap diterapkan sesuai catatan di register.",
  error: "Status partisi galat tidak dapat dibaca.",
  infra: "Infrastruktur",
  ai: "AI, penyedia, dan penagihan",
  client: "Klien",
  rest: "Lainnya",
  open: "Grup terbuka",
  recent: "Tercatat dalam satu jam terakhir",
  partitions: "Partisi",
  registers: "Commit siap diterapkan",
  unavailable: "Register tidak tersedia",
  empty: "Tidak ada commit siap diterapkan di register.",
  baseline: "Penerapan terakhir yang tercatat",
  declared: "Entri bertanda READY di register",
};
