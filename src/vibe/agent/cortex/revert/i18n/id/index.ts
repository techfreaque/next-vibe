import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Batalkan Perubahan File",
    titleShort: "Batalkan Perubahan",
    description:
      "Membatalkan satu cortex-edit atau cortex-write: file kembali ke versi tepat sebelum perubahan itu. Kirim revisionId dari hasil edit tersebut. Kalau file berubah lagi setelahnya, panggilan berhenti dengan konflik; set force ke true untuk tetap memulihkan versi sebelum edit dan membuang perubahan sesudahnya.",
    dynamicTitle: "{{path}} dipulihkan",
    status: {
      loading: "Membatalkan...",
      done: "Dibatalkan",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      revisionId: {
        label: "Revisi",
        description: "revisionId dari hasil cortex-edit atau cortex-write",
      },
      force: {
        label: "Timpa perubahan sesudahnya",
        description:
          "Pulihkan versi sebelum edit meski file sudah berubah setelah edit itu",
      },
    },
    submitButton: {
      label: "Batalkan",
      loadingText: "Membatalkan...",
    },
    response: {
      path: { content: "Path" },
      changed: { text: "Dipulihkan" },
      forced: { text: "Perubahan sesudahnya ditimpa" },
      size: { text: "Ukuran" },
      updatedAt: { content: "Diperbarui" },
      newRevisionId: { content: "Revisi untuk membatalkan" },
      diff: { content: "Yang berubah" },
    },
    errors: {
      validation: {
        title: "Input Salah",
        description: "Kirim revisionId dari hasil edit",
      },
      network: { title: "Offline", description: "Server tidak bisa dihubungi" },
      unauthorized: { title: "Belum Masuk", description: "Masuk dulu" },
      forbidden: {
        title: "Tidak Ada Akses",
        description: "Kamu tidak bisa mengubah file ini",
      },
      notFound: {
        title: "Revisi Tidak Ditemukan",
        description: "Riwayat perubahan ini sudah tidak disimpan",
      },
      revisionNotFound:
        "Riwayat perubahan ini sudah tidak disimpan. Kami hanya menyimpan {{perFile}} perubahan terakhir per file.",
      server: { title: "Server Error", description: "Gagal membatalkan" },
      unknown: { title: "Error", description: "Ada yang salah" },
      unsavedChanges: {
        title: "Perubahan Belum Disimpan",
        description: "Simpan atau buang dulu",
      },
      conflict: {
        title: "File Sudah Berubah",
        description: "File berubah setelah edit ini",
      },
      changedSince:
        "{{path}} berubah setelah edit ini. Membatalkan sekarang juga membuang perubahan sesudahnya. Panggil lagi dengan force: true untuk tetap memulihkan versi sebelum edit.",
      fileGone:
        "{{path}} dihapus atau dipindah setelah edit ini. Panggil lagi dengan force: true untuk membuatnya ulang dengan isi sebelum edit.",
    },
    success: {
      title: "Dibatalkan",
      description: "File kembali ke versi sebelum perubahan",
    },
    widget: {
      showAll: "Lihat diff lengkap ({{count}})",
      showLess: "Lebih sedikit",
      truncated: "Diff dipersingkat. Sisanya ada di file.",
      noLineChanges: "Tidak ada baris yang berubah",
      revert: "Batalkan perubahan ini",
      reverting: "Membatalkan...",
      reverted: "Beres. File kembali ke versi sebelum perubahan ini.",
      revertedForced:
        "Beres. Versi sebelum edit menggantikan perubahan sesudahnya.",
      alreadyReverted:
        "Tidak ada yang perlu dibatalkan. File sudah sama dengan versi sebelum perubahan ini.",
      conflictTitle: "File berubah setelah edit ini",
      conflictDescription:
        "Memulihkan versi sebelum edit juga membuang semua yang diubah sesudahnya.",
      restoreAnyway: "Tetap pulihkan versi sebelum edit",
      confirmTitle: "Timpa perubahan sesudahnya?",
      confirmDescription:
        "{{path}} kembali seperti sebelum edit ini. Perubahan sesudahnya hilang, kecuali kamu membatalkan pemulihan ini.",
      confirmCancel: "Simpan file sekarang",
      confirmProceed: "Tetap pulihkan",
      undoRevert: "Batalkan pemulihan",
      cliHint: "Batalkan: vibe cortex-revert --revisionId={{revisionId}}",
    },
  },
};
