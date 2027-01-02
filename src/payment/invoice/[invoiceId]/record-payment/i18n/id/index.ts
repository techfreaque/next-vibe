import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Penagihan",
  tags: {
    payment: "pembayaran",
    invoice: "faktur",
  },
  post: {
    title: "Catat pembayaran",
    titleShort: "Catat pembayaran",
    description:
      "Catat pembayaran faktur secara manual. Status faktur berubah menjadi Lunas setelah pembayaran penuh.",
    form: {
      title: "Catat pembayaran",
      description: "Masukkan detail pembayaran untuk faktur ini",
    },
    response: {
      success: "Pembayaran dicatat",
      message: "Pesan status",
    },
    errors: {
      missingRate:
        "Tidak ada kurs {{from}} ke {{to}} untuk {{date}}. Tambahkan di kurs mata uang atau isi kurs pada pembayaran.",
      fxIncomplete:
        "Untuk pembayaran dalam mata uang lain, isi mata uang dan jumlah yang dibayar. Kurs boleh dikosongkan.",
      amountMismatch:
        "Jumlah tidak cocok dengan pembayaran pada kurs ini. Pembayaran ini melunasi {{amount}} {{currency}}.",
      bankCurrency:
        "Rekening bank ini dalam {{bankCurrency}}, bukan {{paymentCurrency}}. Pilih rekening atau mata uang yang sesuai.",
      amountRequired: "Isi jumlah yang diterima.",
      writeOffIncomplete: "Pilih akun penghapusan dan isi alasannya.",
      writeOffWithAdvance:
        "Satu pembayaran bisa menghapus selisih atau menyimpan kelebihan, tidak keduanya.",
      writeOffNothingLeft:
        "Tidak ada yang perlu dihapus: pembayaran menutup jumlah terbuka.",
      writeOffLimit:
        "Selisih melebihi 5% dari total dokumen. Catat pembayaran sebagian saja.",
      writeOffAccount:
        "Pilih akun aktif yang bisa diposting milik perusahaan ini untuk penghapusan. Akun bank, kas, piutang, utang, dan uang muka tidak diizinkan.",
      advanceAccount:
        "Perusahaan ini tidak punya akun uang muka pelanggan yang aktif. Tambahkan akun bertipe Uang muka pelanggan.",
      ledgerRequired:
        "Penghapusan dan uang muka hanya untuk faktur yang tercatat di pembukuan perusahaan.",
      advanceCustomer:
        "Faktur ini tidak mencantumkan pelanggan, jadi kelebihan tidak bisa disimpan. Hubungkan kontak terlebih dahulu.",
      receiptKeyConflict:
        "Kunci bukti bayar ini sudah dipakai untuk pembayaran lain.",
      paymentPrecision:
        "Masukkan nominal positif dengan maksimal dua angka desimal.",
      paymentStatus:
        "Pembayaran bisa dicatat untuk faktur terbuka dengan nominal positif.",
      overpayment: "Pembayaran melebihi sisa tagihan.",
      fullPayment:
        "Untuk faktur tanpa perusahaan, masukkan seluruh sisa tagihan.",
      issuancePosting:
        "Sebelum mencatat pembayaran, bukukan piutang sebesar total faktur.",
      paymentAccount:
        "Pilih rekening bank atau akun kas aktif milik perusahaan ini.",
      paymentPosting:
        "Periksa tanggal pembayaran, mata uang perusahaan, dan akun pembukuan.",
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk melanjutkan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter pembayaran tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal pada server",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi kesalahan jaringan",
      },
      forbidden: {
        title: "Perlu izin mencatat pembayaran",
        description:
          "Untuk mencatat pembayaran, Anda perlu izin mengelola faktur ini.",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Faktur tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Faktur sudah lunas atau dibatalkan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Berhasil",
      description: "Pembayaran manual dicatat",
    },
  },
  enums: {
    manualPaymentMethod: {
      cash: "Tunai",
      bankTransfer: "Transfer bank",
      other: "Lainnya",
    },
  },
  invoiceId: {
    label: "ID faktur",
    description: "ID faktur yang pembayarannya akan dicatat",
    placeholder: "Masukkan ID faktur",
  },
  amount: {
    label: "Jumlah pembayaran",
    description: "Nominal yang diterima",
    placeholder: "0.00",
  },
  method: {
    label: "Metode pembayaran",
    description: "Cara pembayaran diterima",
    placeholder: "Pilih metode",
  },
  paidAt: {
    label: "Tanggal pembayaran",
    description: "Tanggal saat pembayaran diterima",
    placeholder: "Pilih tanggal",
  },
  receiptKey: {
    label: "Kunci bukti bayar",
    description:
      "Gunakan kunci yang sama saat mencoba lagi. Untuk bukti bayar lain, gunakan kunci baru.",
  },
  accountNodeId: {
    label: "Akun pembayaran",
    description: "Pilih rekening bank atau akun kas yang menerima pembayaran.",
    placeholder: "Pilih akun",
  },
  widget: {
    paymentDetails: "Cara, tanggal, dan rekening pembayaran",
    remainingAfterPayment:
      "Setelah pembayaran ini, masih ada {{amount}} yang harus dibayar.",
    defaultAccount: "Pembayaran dicatat di {{name}} jika akun tidak dipilih.",
    fxSection: "Mata uang lain",
    fxHint:
      "Isi hanya jika dana masuk dalam mata uang selain mata uang faktur.",
    convertedAmount: "Melunasi {{amount}} dari faktur",
    rateHint: "1 {{from}} = {{rate}} {{to}}",
    rateMissing: "Belum ada kurs tersimpan untuk tanggal ini. Isi kursnya.",
    difference: "Selisih",
    backToInvoices: "Kembali ke daftar faktur",
    retryInvoice: "Coba lagi",
    loadingInvoice: "Memeriksa akses ke faktur…",
    details: "Detail pembayaran",
    back: "Kembali",
    submit: "Catat pembayaran",
    received: "{{amount}} dari {{customer}} sudah dicatat.",
    paymentRecorded: "Pembayaran sudah dicatat.",
    viewInvoice: "Lihat faktur",
    useFullAmount: "Gunakan jumlah penuh {{amount}}",
    amountDue: "Sisa tagihan {{amount}}",
    notOpenTitle: "Faktur ini tidak berstatus terbuka",
    notOpenMessage:
      "Pembayaran hanya bisa dicatat untuk faktur terbit yang belum lunas. Terbitkan faktur ini atau buka faktur yang sesuai.",
  },
  writeOffAccountId: {
    label: "Akun penghapusan selisih",
    description:
      "Akun untuk selisih, misalnya biaya bank atau diskon pembayaran awal yang Anda berikan. Kosongkan jika sisanya tetap terbuka.",
  },
  writeOffReason: {
    label: "Alasan penghapusan",
    description:
      "Tampil di jurnal, misalnya biaya bank atau diskon 2% karena bayar lebih awal.",
    placeholder: "Biaya bank",
  },
  overpaymentAsAdvance: {
    label: "Simpan kelebihan sebagai uang muka pelanggan",
    description:
      "Mencatat jumlah di atas saldo terbuka sebagai uang muka untuk faktur berikutnya dari pelanggan ini.",
  },
  paymentCurrency: {
    label: "Mata uang pembayaran",
    description:
      "Mata uang dana yang masuk, jika berbeda dari faktur. Kosongkan untuk mata uang faktur.",
    placeholder: "EUR",
  },
  paymentAmount: {
    label: "Jumlah dalam mata uang pembayaran",
    description:
      "Jumlah yang masuk ke rekening Anda dalam mata uang pembayaran.",
    placeholder: "0.00",
  },
  exchangeRate: {
    label: "Kurs",
    description:
      "Nilai 1 unit mata uang pembayaran dalam mata uang faktur. Kosongkan untuk memakai kurs tersimpan pada tanggal pembayaran.",
    placeholder: "1,10",
  },
};
