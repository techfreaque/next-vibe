import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    cortex: "Cortex",
  },
  enums: {
    source: {
      ai: "AI",
      user: "Pengguna",
      background: "Proses latar belakang",
      sync: "Sinkronisasi",
    },
    operation: {
      edit: "Edit",
      write: "Tulis",
      revert: "Batalkan",
      restore: "Pulihkan",
      create: "Buat",
      delete: "Hapus",
      move: "Pindah",
      protect: "Lindungi",
      pin: "Sematkan",
      unpin: "Lepas sematan",
    },
  },
  fields: {
    path: {
      label: "File",
      description: "Path file Cortex, mis. /memories/identity/name.md",
      placeholder: "/memories/identity/name.md",
    },
    revisionId: {
      label: "Versi",
      description: "revisionId dari salah satu entri cortex-history",
    },
    beforeChange: {
      label: "Versi sebelum perubahan ini",
      description:
        "Pulihkan isi tepat sebelum perubahan ini, bukan tepat sesudahnya",
    },
  },
  response: {
    path: { content: "File" },
    fileExists: { text: "File ada" },
    total: { text: "Versi" },
    revisions: { content: "Versi" },
    revisionId: { content: "Versi" },
    createdAt: { content: "Diubah" },
    source: { content: "Diubah oleh" },
    operation: { content: "Alat" },
    added: { content: "Baris ditambah" },
    removed: { content: "Baris dihapus" },
    size: { content: "Ukuran" },
    isCurrent: { text: "Versi sekarang" },
    content: { content: "Isi versi ini" },
    changeDiff: { content: "Yang dilakukan perubahan ini" },
    currentDiff: { content: "Yang berubah kalau dipulihkan" },
    changed: { text: "Dipulihkan" },
    newRevisionId: { content: "Versi untuk membatalkan" },
    updatedAt: { content: "Diperbarui" },
  },
  errors: {
    validation: {
      title: "Input Salah",
      description: "Isi path file Cortex atau revisionId dari cortex-history",
    },
    network: { title: "Offline", description: "Server tidak bisa dihubungi" },
    unauthorized: { title: "Belum Masuk", description: "Masuk dulu" },
    forbidden: {
      title: "Tidak Ada Akses",
      description: "Kamu tidak bisa mengubah file ini",
    },
    notFound: {
      title: "Versi Tidak Ditemukan",
      description: "Versi ini sudah tidak disimpan",
    },
    revisionNotFound:
      "Versi ini sudah tidak disimpan. Kami hanya menyimpan {{perFile}} perubahan terakhir per file. Lihat cortex-history untuk tahu apa yang masih ada.",
    server: {
      title: "Error Server",
      description: "Riwayat tidak bisa dimuat",
    },
    unknown: { title: "Error", description: "Ada yang salah" },
    unsavedChanges: {
      title: "Perubahan Belum Disimpan",
      description: "Simpan atau buang dulu",
    },
    conflict: {
      title: "Konflik",
      description: "File berubah saat dipulihkan. Coba lagi.",
    },
  },
  list: {
    title: "Riwayat File",
    titleShort: "Riwayat",
    description:
      "Menampilkan versi tersimpan dari satu file Cortex, yang terbaru dulu. Tiap entri adalah satu perubahan: kapan terjadi, siapa yang membuatnya (AI atau pengguna), dengan alat apa (edit, write, revert, restore), berapa baris ditambah dan dihapus, dan apakah sama dengan file sekarang. cortex-revision menampilkan satu versi beserta diff-nya terhadap file sekarang, cortex-restore mengembalikannya. Untuk tiap file disimpan 20 perubahan terakhir.",
    dynamicTitle: "Riwayat {{path}}",
    status: {
      loading: "Memuat riwayat...",
      done: "Riwayat",
    },
    submitButton: {
      label: "Lihat riwayat",
      loadingText: "Memuat...",
    },
    success: {
      title: "Riwayat dimuat",
      description: "Versi tersimpan dari file ini",
    },
  },
  view: {
    title: "Versi File",
    titleShort: "Versi",
    description:
      "Menampilkan satu versi tersimpan dari file Cortex: isi lengkapnya, apa yang dilakukan perubahan itu (diff sebelum ke sesudah) dan bedanya dengan file sekarang (currentDiff persis yang akan diterapkan cortex-restore). revisionId diambil dari cortex-history.",
    dynamicTitle: "Versi {{path}}",
    status: {
      loading: "Memuat versi...",
      done: "Versi",
    },
    submitButton: {
      label: "Lihat versi",
      loadingText: "Memuat...",
    },
    success: {
      title: "Versi dimuat",
      description: "Versi tersimpan beserta diff-nya",
    },
  },
  restore: {
    title: "Pulihkan Versi File",
    titleShort: "Pulihkan Versi",
    description:
      "Mengembalikan versi tersimpan dari file Cortex: isi tepat sesudah perubahan itu menjadi isi file sekarang. Dengan beforeChange true, yang kembali adalah isi tepat sebelum perubahan itu, jadi perubahan itu dan semua yang sesudahnya dibatalkan. File yang sudah dihapus akan dibuat lagi. Pemulihan disimpan sebagai versi baru, jadi bisa dibatalkan: panggil lagi dengan newRevisionId yang dikembalikan dan beforeChange true. revisionId diambil dari cortex-history.",
    dynamicTitle: "{{path}} dipulihkan",
    status: {
      loading: "Memulihkan...",
      done: "Dipulihkan",
    },
    submitButton: {
      label: "Pulihkan",
      loadingText: "Memulihkan...",
    },
    success: {
      title: "Versi dipulihkan",
      description: "File sudah berisi versi yang dipulihkan",
    },
  },
  widget: {
    versionTitle: "Versi dari {{date}}",
    emptyTitle: "Belum ada versi tersimpan",
    emptyMessage:
      "Setiap perubahan file ini muncul di sini. {{perFile}} perubahan terakhir per file disimpan.",
    fileGone:
      "File ini sudah tidak ada. Memulihkan sebuah versi akan membuatnya lagi.",
    current: "Sekarang",
    byAi: "Diubah oleh AI",
    byUser: "Diubah oleh kamu",
    byBackground: "Diubah oleh proses latar belakang",
    bySync: "Disinkronkan dari perangkat lain",
    view: "Lihat",
    restore: "Pulihkan",
    restoreBefore: "Pulihkan versi sebelum perubahan ini",
    restoring: "Memulihkan...",
    restored: "Dipulihkan. Isi sebelumnya disimpan sebagai versi baru.",
    alreadyCurrent:
      "Tidak ada yang perlu dipulihkan. Isi file sudah sama persis.",
    undo: "Batalkan pemulihan",
    undone: "Pemulihan dibatalkan.",
    sameAsCurrent: "Versi ini sama dengan file sekarang.",
    showContent: "Tampilkan isi",
    hideContent: "Sembunyikan isi",
    emptyContent: "File kosong",
    confirmTitle: "Pulihkan versi ini?",
    confirmDescription:
      "{{path}} mendapat isi dari {{date}}. Isi sekarang tetap disimpan sebagai versi, jadi kamu bisa membatalkannya.",
    confirmBeforeTitle: "Pulihkan versi sebelum perubahan ini?",
    confirmBeforeDescription:
      "{{path}} kembali seperti tepat sebelum perubahan dari {{date}}. Isi sekarang tetap disimpan sebagai versi, jadi kamu bisa membatalkannya.",
    confirmCancel: "Simpan file sekarang",
    confirmProceed: "Pulihkan",
  },
};
