import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    planStatus: {
      planned: "Terjadwal",
      held: "Ditahan",
      inBatch: "Dalam batch pembayaran",
      awaitingBank: "Sudah dibayar, menunggu mutasi bank",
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
    payDue: "Bayar tagihan jatuh tempo",
    noDueDate: "Tanggal jatuh tempo belum dicatat",
    batchAmountHint:
      "Jumlah ini berasal dari rencana saat ini. Buka kelompok pembayaran untuk melihat jumlah yang tersimpan.",
    title: "Rencana pembayaran",
    titleShort: "Rencana pembayaran",
    description:
      "Kapan dan berapa setiap tagihan pemasok yang terbuka dibayar. Tagihan dengan diskon dibayar di hari terakhir diskon, sisanya saat jatuh tempo.",
    success: "Rencana pembayaran dimuat",
    release: "Buat batch pembayaran",
    batches: "Batch pembayaran",
    empty: "Tidak ada yang perlu dibayar",
    emptyMessage:
      "Tidak ada tagihan pemasok yang diterima atau disetujui yang masih terbuka.",
    addIban: "Tambah rekening bank",
    dueBy: "Harus dibayar sampai {{date}}",
  },
  schedule: {
    title: "Ubah pembayaran",
    titleShort: "Ubah",
    description:
      "Geser tanggal bayar, bayar sebagian, atau tahan tagihan. Kolom kosong tidak berubah.",
    success: "Tersimpan",
    submit: "Simpan",
    noIban: "Pemasok ini belum punya rekening bank",
    noIbanHint:
      "Tagihan tidak masuk batch apa pun sampai Anda menambahkannya. Setelah itu berlaku untuk semua tagihan pemasok ini.",
  },
  release: {
    noPayingAccountHint: "Isi IBAN sekali. Setiap batch akan memakainya.",
    noPayingAccount: "Perusahaan Anda belum punya rekening untuk membayar",
    paidEarly: "Direncanakan {{date}}, dengan batch ini keluar lebih awal",
    plannedFor: "Direncanakan {{date}}",
    title: "Buat batch pembayaran",
    titleShort: "Batch pembayaran",
    description:
      "Tagihan yang dicentang masuk ke satu batch. Setelah disetujui, Anda bisa mengekspor file bank.",
    success: "Batch pembayaran dibuat",
    submit: "Buat batch",
    created:
      "Tagihan: {{count}} · {{amount}}, tanggal eksekusi {{date}}. Sekarang menunggu persetujuan.",
    openBatch: "Buka batch",
    reasons: {
      alreadyPaid: "sudah dibayar menurut bukti",
      held: "ditahan",
      notApproved: "belum disetujui",
      noIban: "rekening bank belum ada",
    },
    solve: {
      notApproved: "Buka tagihan",
    },
    summary: "Tagihan: {{count}} · {{amount}}",
    nothing: "Tidak ada tagihan yang bisa dibayar sampai hari ini",
    nothingHint:
      "Tagihan harus sudah disetujui dan dijadwalkan sampai hari ini, dan pemasoknya punya rekening bank.",
    leftOut: "Tidak dimasukkan: {{count}}",
  },
  fields: {
    payingAccount: "Dibayar dari rekening",
    untilDay: "Hingga {{date}}",
    companyId: "Perusahaan",
    until: "Rencanakan sampai",
    untilHint:
      "Menampilkan tagihan yang harus dibayar sampai hari ini. Kosong berarti empat minggu ke depan.",
    totals: "Total",
    days: "Tagihan yang ditampilkan per tanggal bayar",
    bills: "Tagihan",
    billId: "Tagihan",
    plannedDate: "Bayar pada",
    plannedDateHint: "Hari pembayaran dikirim.",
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
    payDate: "Bayar pada",
    payDateHint:
      "Hari bank mengirim uangnya. Menampilkan semua tagihan yang dijadwalkan sampai hari ini.",
    currency: "Mata uang",
    currencyHint:
      "Satu batch per mata uang. Kosong berarti mata uang perusahaan.",
    batchNumber: "Batch pembayaran",
    billCount: "Tagihan",
    executionDate: "Tanggal eksekusi",
    skipped: "Tidak dimasukkan",
    overdue: "Lewat jatuh tempo, termasuk dalam batch",
    isOverdue: "Lewat jatuh tempo",
    isOverdueHint:
      "Semua tagihan terbuka yang lewat jatuh tempo, juga yang ada di batch atau ditahan.",
    leftOut: "Tidak termasuk: {{reason}}",
    discounts: "Diskon yang masih bisa didapat",
    amount: "Jumlah",
    supplier: "Pemasok",
    billNumber: "Nomor tagihan",
    dueDate: "Jatuh tempo",
    open: "Sisa tagihan",
    dateSource: "Kenapa hari ini",
    status: "Status",
    blocked: "Belum bisa dibayar",
    blockedHint:
      "Tagihan yang ditahan, belum disetujui, atau tanpa rekening bank.",
    billIdsHint:
      "Hanya tagihan ini, kapan pun jadwal bayarnya. Kosong mengambil semua yang dijadwalkan sampai tanggal pilihan.",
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
