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
  release: {
    title: "Rilis produksi",
    description:
      "Periksa commit, perbarui kedua node produksi, dan verifikasi rilis dari kedua edge.",
    commit: "Commit",
    mode: "Tindakan",
    modeDescription:
      "Verifikasi rilis aktif, periksa atau rilis commit, atau lanjutkan verifikasi.",
    checked: "Commit lolos pemeriksaan rilis",
    verified: "Kedua node dan edge terverifikasi",
    complete: "Rilis selesai",
    blocked: "Rilis perlu ditinjau",
    nodeMismatch: "Node yang berjalan tidak sesuai dengan commit target.",
    browserFailed: "Pemeriksaan browser gagal pada setidaknya satu edge.",
    edgeReportFailed: "Laporan kegagalan edge tidak dapat dibaca.",
    rollFailed: "Peluncuran gagal. Periksa log image-push.",
    interruptedRoll:
      "Peluncuran sudah dimulai. Periksa kedua node sebelum mencoba lagi.",
    browser: "Pemeriksaan browser lulus · S1 {{s1}} · S2 {{s2}}",
    edge: "Respons ke pengguna · 502 {{user502}} · 503 {{user503}} · 504 {{user504}}",
    configMissing: "Konfigurasikan kedua node HA dan perintah verifikasi.",
    locked: "Operasi rilis lain sedang berjalan.",
    noCheckpoint: "Tidak ada rilis tersimpan untuk commit ini.",
  },
};
