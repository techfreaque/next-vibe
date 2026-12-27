import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Unggah tagihan pemasok",
  titleShort: "Unggah tagihan",
  description:
    "Pilih PDF atau foto tagihan. Periksa rinciannya sebelum menyimpan draf.",
  tags: {
    finance: "keuangan",
    suppliers: "pemasok",
  },
  success: {
    title: "Tagihan terbaca",
    description: "Periksa isian dan pembayaran yang cocok.",
  },
  fields: {
    companyId: {
      label: "Perusahaan",
      description: "Perusahaan yang menerima tagihan.",
    },
    vendorId: {
      label: "Pemasok",
      description: "Pemasok yang mengirim tagihan.",
    },
    file: {
      label: "File tagihan",
      description:
        "PDF, JPG, atau PNG. PDF yang berisi teks dapat mengisi beberapa kolom. Masukkan rincian dari foto secara manual.",
    },
    filename: {
      label: "Nama file",
      description: "Nama untuk menyimpan dokumen asli.",
    },
    debitAccountId: {
      label: "Bukukan ke akun",
      description:
        "Akun beban untuk tagihan ini, atau akun saldo prabayar untuk isi ulang. Kosong memakai akun dari pengirim email pemasok.",
    },
    dryRun: {
      label: "Baca saja, jangan simpan",
      description:
        "Menampilkan hasil baca dan pembayaran yang cocok tanpa menyimpan tagihan.",
    },
    reference: {
      label: "Nomor tagihan",
      description: "Perbaiki jika salah terbaca.",
    },
    date: {
      label: "Tanggal tagihan",
      description: "Tanggal yang tercetak di tagihan.",
    },
    currency: {
      label: "Mata uang",
      description: "Mata uang tagihan.",
    },
    grossAmount: {
      label: "Total termasuk pajak",
      description:
        "Jumlah yang ditagih termasuk pajak, pakai titik untuk desimal, mis. 111.00.",
    },
    taxAmount: {
      label: "Pajak",
      description: "Pajak yang tertera di tagihan. 0 jika tidak ada.",
    },
    bankDraftBillId: {
      label: "Pembayaran sudah dibukukan",
      description:
        "Tagihan yang dibuat dari pembayaran bank dan masih menunggu dokumen ini.",
    },
  },
  response: {
    extracted: "Terbaca dari PDF",
    outcome: "Hasil",
    issue: "Masalah membaca",
    missing: "Masih kurang",
    billId: "Tagihan",
    archivedOriginalId: "Dokumen asli tersimpan",
    bankMatches: "Pembayaran bank yang cocok",
  },
  enums: {
    outcome: {
      preview: "Pratinjau",
      created: "Draf tagihan tersimpan",
      linked: "Terhubung ke pembayaran bank",
      existing: "Sudah tercatat",
      needsFields: "Data kurang",
    },
    issue: {
      missingFields: "Tidak semua bisa dibaca. Lengkapi sisanya.",
      conflictingDocuments:
        "PDF berisi jumlah yang bertentangan atau lebih dari satu dokumen.",
      unreadable: "Isi atau periksa rinciannya sambil melihat dokumen asli.",
      incomplete: "PDF lebih dari lima halaman. Periksa jumlahnya.",
    },
    missing: {
      reference: "Nomor tagihan",
      date: "Tanggal tagihan",
      currency: "Mata uang",
      grossAmount: "Total",
      taxAmount: "Pajak",
      debitAccountId: "Akun",
    },
    matchKind: {
      exact: "Jumlah sama",
      fx: "Jumlah sama setelah konversi mata uang",
      bankDraft: "Dibukukan dari bank, menunggu tagihan ini",
    },
  },
  widget: {
    dropHint:
      "Letakkan PDF, JPG, atau PNG di sini. Tanggal dan jumlah dibaca dari PDF yang berisi teks. Untuk foto, isi sendiri.",
    otherFile: "Pilih file lain",
    choose: "Pilih tagihan",
    submitPreview: "Baca tagihan",
    submitSave: "Simpan draf tagihan",
    noMatches:
      "Belum ada pembayaran bank terbuka ke pemasok ini yang cocok dengan jumlah dan tanggalnya.",
    openBill: "Buka tagihan",
    openBankLine: "Rekonsiliasi pembayaran",
    daysAfter: "{{days}} hari setelah tagihan",
    daysBefore: "{{days}} hari sebelum tagihan",
    sameDay: "Di hari tagihan",
    back: "Kembali",
    missingHint: "Lengkapi isian yang kurang lalu baca lagi.",
    readTitle: "Isi tagihan",
    paymentTitle: "Pembayaran bank",
  },
  errors: {
    validation: {
      title: "Periksa tagihan",
      description: "Ada kolom yang kosong atau tidak valid.",
    },
    network: {
      title: "Masalah koneksi",
      description: "Server tidak dapat dihubungi. Coba lagi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk mengunggah tagihan pemasok.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description: "Anda perlu hak mengelola dokumen perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Pemasok, akun, atau tagihan tidak ada di perusahaan ini.",
    },
    server: {
      title: "Kesalahan server",
      description: "Tagihan gagal diproses. Coba lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Ada yang salah. Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan Anda dulu.",
    },
    conflict: {
      title: "Bentrok dengan tagihan",
      description:
        "Tagihan bernomor ini sudah ada dengan jumlah lain, atau ada pembayaran bank yang menunggunya. Pilih pembayaran itu.",
    },
    notPdf: "Pilih tagihan dalam format PDF, JPG, atau PNG.",
    tooLarge: "PDF lebih dari 2 MB.",
    vendorNotFound: "Pemasok ini tidak ada atau milik perusahaan lain.",
    accountUnusable:
      "Pilih akun beban yang aktif, atau akun saldo prabayar untuk isi ulang.",
  },
  billDescription: "Tagihan pemasok diunggah sebagai PDF",
};
