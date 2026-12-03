import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Tutup periode",
    titleShort: "Tutup periode",
    description:
      "Tutup periode akuntansi setelah memosting atau menghapus semua draf entri jurnal.",
    periodId: {
      label: "Periode akuntansi",
      description: "Pilih periode terbuka yang akan ditutup",
      placeholder: "Pilih periode",
    },
    errors: {
      unauthorized: { title: "Akses ditolak", description: "Perlu masuk" },
      validation: {
        title: "Kesalahan validasi",
        description: "Pilih periode akuntansi yang valid",
      },
      forbidden: {
        title: "Akses ditolak",
        description:
          "Hanya pengguna dengan peran akuntan yang dapat menutup periode",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal menutup periode",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      conflict: {
        title: "Masih ada draf jurnal",
        description: "Posting semua entri jurnal sebelum menutup periode",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Server tidak dapat dijangkau",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Periode tidak ditemukan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Periode ditutup",
      description: "Periode akuntansi sudah ditutup",
    },
    widget: {
      closeNamed: "Tutup {{name}}",
      draftCount: "Draf entri jurnal",
      reviewDrafts: "Tinjau draf jurnal",
      checkingPeriod: "Memeriksa detail periode…",
      checkingDrafts: "Memeriksa draf entri jurnal…",
      previewFailed: "Gagal memuat detail periode",
      draftCheckFailed: "Gagal memeriksa draf entri jurnal",
      alreadyClosedTitle: "Periode sudah ditutup",
      alreadyClosedMessage:
        "Periode akuntansi ini sudah ditutup. Tidak perlu tindakan lagi.",
      notOpenTitle: "Periode tidak bisa ditutup",
      notOpenMessage:
        "Hanya periode akuntansi yang terbuka yang bisa ditutup. Periode yang terkunci tidak bisa ditutup lagi.",
      draftsBlocking:
        "Masih ada {{count}} draf entri jurnal di periode ini. Posting atau hapus draf sebelum menutup periode.",
      unbalancedWarning:
        "Total debit dan kredit yang sudah diposting belum seimbang. Periksa neraca saldo dan tinjau posting jurnal sebelum menutup periode.",
      closedLabel: "Ditutup",
      failedLabel: "Gagal",
      confirmTitle: "Tutup periode akuntansi?",
      confirmDescription:
        "Penutupan periode bersifat permanen. Entri jurnal baru tidak bisa diposting ke periode yang sudah ditutup.",
      confirmButton: "Ya, tutup periode",
      cancelButton: "Batal",
    },
  },
  title: "Tutup periode",
  description: "Tutup periode akuntansi",
  category: "Bagan akun",
  tag: "Periode",
};
