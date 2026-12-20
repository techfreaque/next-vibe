import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Kanon cerita",
    description:
      "Lihat kanon terkini, cerita yang selesai, dan riwayat perubahan proyek ini.",
  },
  post: {
    title: "Usulkan penutupan cerita",
    description:
      "Simpan ringkasan dengan tautan ke sumber dan ajukan perubahan untuk ditinjau.",
  },
  patch: {
    title: "Tinjau perubahan kanon",
    description:
      "Terapkan perubahan pilihan atau batalkan satu kelompok perubahan dari riwayat.",
  },
  fields: {
    folder: "Folder proyek",
    page: "Halaman",
    thread: "Cerita asli",
    message: "Pesan sumber",
    detail: "Tingkat perincian",
    retention: "Penyimpanan ringkasan",
    summary: "Ringkasan cerita",
    changes: "Usulan perubahan",
    decision: "Keputusan peninjauan",
    story: "Catatan cerita",
    events: "Riwayat kanon",
    entries: "Kanon terkini",
    sources: "Cerita asli",
  },
  ui: {
    labelWithDetail: "{{label}} · {{detail}}",
    next: "Halaman berikutnya",
    previous: "Halaman sebelumnya",
    close: "Selesaikan cerita",
    source: "Buka cerita asli",
    selectSource: "Pilih cerita",
    key: "Entri kanon",
    afterInput: "Teks kanon baru",
    remove: "Hapus dari kanon",
    add: "Tambah perubahan",
    discard: "Buang perubahan",
    save: "Simpan usulan",
    apply: "Terapkan perubahan pilihan",
    finish: "Selesaikan peninjauan",
    undo: "Batalkan perubahan ini",
    confirmUndo: "Konfirmasi pembatalan",
    back: "Kembali",
    pending: "Menunggu peninjauan",
    reviewed: "Sudah ditinjau",
    reversal: "Pembatalan",
    emptyStories: "Belum ada cerita yang selesai.",
    emptyEntries: "Belum ada entri kanon.",
    emptyEvents: "Belum ada perubahan kanon.",
    before: "Sebelum",
    after: "Sesudah",
    none: "Tidak ada entri",
    summaryDiscarded: "Ringkasan dihapus setelah peninjauan.",
    loading: "Memuat kanon cerita…",
    selectChanges: "Pilih perubahan yang ingin diterapkan.",
    publish:
      "Perubahan pilihan akan terlihat oleh semua orang yang dapat membuka proyek.",
    stories: "Catatan cerita",
    saved: "Kanon cerita diperbarui.",
  },
  kind: {
    character: "Tokoh",
    relationship: "Hubungan",
    world: "Dunia cerita",
    timeline: "Linimasa",
  },
  detail: {
    brief: "Singkat",
    detailed: "Terperinci",
  },
  retention: {
    keep: "Simpan ringkasan",
    reviewOnly: "Hapus ringkasan setelah peninjauan",
  },
  errors: {
    missing: "Proyek atau catatan tidak ditemukan.",
    source:
      "Pilih cerita milik Anda di proyek ini yang sudah mendapat balasan teks.",
    denied: "Hanya pengelola proyek yang dapat mengubah kanon.",
    invalid: "Periksa panjang ringkasan, nama, dan perubahan pilihan.",
    conflict:
      "Kanon atau hasil peninjauan sudah berubah. Buka kembali catatannya.",
    failed: "Kanon cerita tidak dapat disimpan atau dimuat.",
  },
};
