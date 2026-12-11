import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    planStatus: {
      planned: "Terjadwal",
      overdue: "Lewat jatuh tempo",
      held: "Ditahan",
      inBatch: "Dalam batch pembayaran",
    },
    dateSource: {
      dueDate: "Jatuh tempo",
      discount: "Batas diskon",
      manual: "Diatur manual",
      billDate: "Tanggal tagihan",
    },
  },
  tags: {
    bills: "tagihan pemasok",
    paymentPlan: "rencana pembayaran",
  },
  plan: {
    title: "Rencana pembayaran",
    titleShort: "Rencana",
    description:
      "Kapan dan berapa setiap tagihan pemasok yang terbuka dibayar. Tagihan dengan diskon dibayar di hari terakhir diskon, sisanya saat jatuh tempo.",
    success: "Rencana pembayaran dimuat",
    show: "Tampilkan rencana",
    release: "Buat batch pembayaran",
    batches: "Batch pembayaran",
    empty: "Tidak ada yang perlu dibayar",
    emptyMessage:
      "Tidak ada tagihan pemasok yang diterima atau disetujui yang masih terbuka.",
    notApproved: "belum disetujui",
    change: "Ubah",
    hold: "Tahan",
    unhold: "Lepas tahanan",
  },
  schedule: {
    title: "Ubah pembayaran",
    titleShort: "Pembayaran",
    description:
      "Geser tanggal bayar, bayar sebagian, atau tahan tagihan. Kolom kosong tidak berubah.",
    success: "Tersimpan",
    submit: "Simpan",
  },
  release: {
    title: "Buat batch pembayaran",
    titleShort: "Batch pembayaran",
    description:
      "Semua tagihan yang disetujui dan dijadwalkan sampai tanggal pilihan masuk ke satu batch. Orang kedua menyetujuinya sebelum file bank bisa diekspor.",
    success: "Batch pembayaran dibuat",
    submit: "Buat batch",
    created:
      "{{count}} tagihan, {{amount}}, tanggal eksekusi {{date}}. Sekarang menunggu persetujuan.",
    openBatch: "Buka batch",
    skippedTitle: "{{count}} tagihan tidak dimasukkan",
    reasons: {
      held: "ditahan",
      notApproved: "belum disetujui",
      noIban: "tidak ada rekening (IBAN) di tagihan",
    },
  },
  fields: {
    companyId: "Perusahaan",
    until: "Rencanakan sampai",
    untilHint:
      "Menampilkan tagihan yang harus dibayar sampai hari ini (YYYY-MM-DD). Kosong berarti empat minggu ke depan.",
    totals: "Total",
    days: "Pembayaran per hari",
    bills: "Tagihan",
    billId: "Tagihan",
    plannedDate: "Bayar pada",
    plannedDateHint: "Hari pembayaran dikirim (YYYY-MM-DD).",
    datePlaceholder: "2026-12-31",
    plannedAmount: "Jumlah yang dibayar",
    plannedAmountHint:
      "Untuk pembayaran sebagian. Kosong membayar sisa terbuka.",
    onHold: "Tahan",
    onHoldHint:
      "Tagihan yang ditahan tidak masuk batch apa pun sampai Anda melepasnya.",
    holdReason: "Alasan",
    note: "Catatan",
    reset: "Kembali otomatis",
    resetHint:
      "Menghapus perubahan Anda; rencana kembali memakai jatuh tempo atau batas diskon.",
    payDate: "Bayar semua yang dijadwalkan sampai",
    payDateHint:
      "Semua tagihan disetujui yang dijadwalkan pada hari ini atau sebelumnya (YYYY-MM-DD).",
    currency: "Mata uang",
    currencyHint:
      "Satu batch per mata uang. Kosong berarti mata uang perusahaan.",
    batchNumber: "Batch pembayaran",
    billCount: "Tagihan",
    executionDate: "Tanggal eksekusi",
    skipped: "Tidak dimasukkan",
    due: "Harus dibayar",
    overdue: "Di antaranya terlambat",
    discounts: "Diskon yang masih bisa didapat",
    amount: "Jumlah",
    supplier: "Pemasok",
    billNumber: "Nomor tagihan",
    dueDate: "Jatuh tempo",
    dateSource: "Kenapa hari ini",
    status: "Status",
  },
  errors: {
    validation: {
      title: "Periksa isian",
      description: "Ada kolom yang kosong atau tidak valid.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Server tidak bisa dihubungi. Coba lagi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk melanjutkan.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description:
        "Untuk mengubah rencana pembayaran Anda perlu peran akuntan, admin, atau pemilik di perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Tagihan atau perusahaan ini tidak ada.",
    },
    server: {
      title: "Terjadi kesalahan",
      description: "Perubahan tidak tersimpan. Coba lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi sesuatu yang tidak terduga. Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan.",
    },
    conflict: {
      title: "Belum bisa sekarang",
      description:
        "Data sudah berubah atau statusnya tidak sesuai. Muat ulang lalu coba lagi.",
    },
    untilInPast: "Akhir rencana sudah lewat.",
    billNotFound: "Tagihan ini tidak ada.",
    billNotOpen:
      "Tagihan ini sudah dibayar, dibatalkan, atau masih draf, jadi tidak ada di rencana.",
    billInBatch:
      "Tagihan ini sudah ada di batch {{batchNumber}}. Batalkan batch untuk mengubahnya.",
    dateInPast: "Tanggal bayar sudah lewat.",
    amountAboveOpen: "Jumlahnya lebih besar dari sisa terbuka ({{open}}).",
    nothingToPay:
      "Tidak ada tagihan disetujui dalam {{currency}} yang dijadwalkan sampai {{date}}.",
  },
};
