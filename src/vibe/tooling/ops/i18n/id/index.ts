import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Ringkasan operasi",
  description:
    "Periksa tugas proyek terbuka, agen pemrograman, kuota, dan log yang belum diselesaikan.",
  read: "Lihat ringkasan",
  instance: "Instans untuk proyek dan log",
  instanceDescription: "Kosongkan untuk membaca data dari instans ini.",
  refresh: "Perbarui kuota",
  refreshDescription: "Minta pengukuran baru jika data dalam cache sudah lama.",
  snapshot: "Ringkasan",
  tasks: "Tugas proyek terbuka",
  agents: "Agen pemrograman aktif",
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
  deploy: "Revisi penerapan",
  head: "HEAD lokal",
  deployed: "Penerapan terverifikasi",
  commitsAhead: "Commit sejak penerapan",
  stale: "Pengukuran lama",
};
