import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Ringkasan operasi",
  description:
    "Periksa tugas proyek terbuka, agen pemrograman, kuota, dan log yang belum diselesaikan.",
  read: "Lihat ringkasan",
  instance: "Instans produksi",
  instanceDescription:
    "Kosongkan untuk menggunakan instans produksi yang sudah dikonfigurasi.",
  refresh: "Perbarui kuota",
  refreshDescription: "Minta pengukuran baru jika data dalam cache sudah lama.",
  snapshot: "Ringkasan",
  tasks: "Tugas proyek terbuka",
  agents: "Agen pemrograman dan hasil terbaru",
  quota: "Kuota langganan",
  errors: "Log belum diselesaikan",
  errorDescription:
    "Hitung kelompok galat dan peringatan yang belum diselesaikan tanpa memuat isinya.",
  open: "Kelompok terbuka",
  recent: "Tercatat dalam satu jam terakhir",
  unavailable: "Tidak tersedia",
  local: "Lokal",
  shown: "Menampilkan {{shown}} dari {{total}}",
  recommendation: "Sumber yang disarankan",
  error: "Data operasi tidak dapat dibaca.",
  deploy: "Revisi di produksi",
  head: "HEAD lokal",
  deployed: "Revisi yang berjalan",
  commitsAhead: "Commit sejak penerapan",
  stale: "Pengukuran lama",
  started: "Mulai berjalan",
  readOnlyQuery: "Kueri hanya baca",
  quotaAge: "Diukur {{hours}} jam lalu",
};
