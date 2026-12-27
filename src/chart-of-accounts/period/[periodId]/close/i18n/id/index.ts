import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  checklist: {
    title: "Daftar periksa tutup buku",
    bank: "Mutasi bank belum direkonsiliasi",
    bills: "Tagihan pemasok perlu diperiksa",
    drafts: "Draf jurnal",
    vat: "Tarif PPN bermasalah",
    vatUnavailable: "Belum ada data tarif PPN",
    vatScope:
      "Akuntan · Tarif pada faktur penjualan yang sudah dibukukan dan memiliki tanggal penyerahan.",
    accountant: "Penanggung jawab · Akuntan",
    openRecord: "Buka {{reference}}",
    more: "Masih ada {{count}} catatan. Selesaikan catatan yang ditampilkan, lalu muat ulang.",
    backToChecklist: "Kembali ke daftar periksa tutup buku",
    refresh: "Perbarui hasil pemeriksaan",
    accruals: "Periksa akrual",
    accrualEvidence: "Bukti pemeriksaan akrual",
    accrualHelp:
      "Cantumkan rujukan kertas kerja atau jurnal akrual. Jika akrual tidak diperlukan, catat alasannya.",
    statutory: "Persetujuan wajib",
    statutoryHelp:
      "Akuntan memeriksa dan menyetujui pelaporan wajib secara terpisah. Penguncian ini mencatat pemeriksaan pembukuan.",
    receipt: "Riwayat penguncian periode",
    actor: "Dikunci oleh",
    time: "Waktu penguncian (UTC)",
    lockButton: "Kunci periode",
    lockHelp:
      "Periode yang dikunci tidak menerima jurnal baru atau perubahan pada tanggal tersebut. Admin atau pemilik perusahaan dapat membuka kembali periode yang dikunci secara biasa.",
    adminOnly:
      "Admin atau pemilik perusahaan harus menyetujui pemeriksaan dan mengunci periode ini.",
    reviewAccess:
      "Akuntan, admin, dan pemilik perusahaan dapat memeriksa daftar ini.",
    conflict: "Periode tidak dapat dikunci",
    blocked:
      "Selesaikan semua butir yang masih terbuka dan perbarui daftar sebelum mengunci.",
    stale: "Periode telah berubah. Perbarui daftar dan periksa kembali.",
  },
  post: {
    title: "Tutup periode",
    titleShort: "Tutup periode",
    description: "Periksa daftar tutup buku, lalu kunci periode akuntansi.",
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
          "Admin atau pemilik perusahaan harus mengunci periode ini.",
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
        "Setelah periode ditutup, jurnal baru hanya bisa dicatat jika admin yang berwenang membukanya kembali.",
      confirmButton: "Ya, tutup periode",
      cancelButton: "Batal",
    },
  },
  title: "Tutup periode",
  description: "Tutup periode akuntansi",
  category: "Bagan akun",
  tag: "Periode",
};
