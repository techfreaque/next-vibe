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
    ownAccount: "Rekening bank kamu sendiri tersimpan untuk {{supplier}}",
    sharedAccount:
      "Rekening bank yang sama juga dipakai {{names}}. Apakah benar?",
    checkAccount: "Periksa rekening",
    plannedFor: "Direncanakan {{date}}",
    reasons: {
      alreadyPaid: "sudah dibayar menurut bukti",
      held: "ditahan",
      notApproved: "belum disetujui",
      noIban: "rekening bank belum ada",
    },
    solve: {
      notApproved: "Buka tagihan",
    },
    nothing: "Tidak ada tagihan yang bisa dibayar sampai hari ini",
    nothingHint:
      "Tagihan harus sudah disetujui dan dijadwalkan sampai hari ini, dan pemasoknya punya rekening bank.",
    leftOut: "Tidak dimasukkan: {{count}}",
  },
  sums: {
    open: "Semua tagihan pemasok yang belum dibayar",
    due: "Di antaranya dibayar sampai {{date}}",
    inBatch: "Di antaranya sudah masuk pembayaran massal",
    held: "Di antaranya ditahan",
    awaitingBank: "Di antaranya lunas menurut bukti, mutasi bank belum ada",
    later: "Di antaranya dijadwalkan nanti",
    discounts: "Diskon yang kamu hemat",
    overdue: "Lewat jatuh tempo (sudah dihitung di atas)",
    openShort: "Tagihan belum dibayar: {{amount}}",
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
    currency: "Mata uang",
    batchNumber: "Batch pembayaran",
    billCount: "Tagihan",
    executionDate: "Tanggal eksekusi",
    isOverdue: "Lewat jatuh tempo",
    isOverdueHint:
      "Semua tagihan terbuka yang lewat jatuh tempo, juga yang ada di batch atau ditahan.",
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
  },
};
