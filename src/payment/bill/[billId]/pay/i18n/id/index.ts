import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "pembayaran", bill: "tagihan pemasok", ap: "utang usaha" },
  post: {
    title: "Catat pembayaran",
    titleShort: "Catat pembayaran",
    description:
      "Bayar tagihan yang disetujui secara penuh atau sebagian. Hapus selisih kecil atau simpan kelebihan sebagai uang muka.",
    billId: {
      label: "Tagihan",
      description: "Tagihan yang akan ditandai lunas",
    },
    errors: {
      requestKeyConflict: "Kunci ini sudah dipakai permintaan lain.",
      missingRate:
        "Tidak ada kurs {{from}} ke {{to}} untuk {{date}}. Tambahkan di kurs mata uang atau isi kurs pada pembayaran.",
      fxIncomplete:
        "Untuk pembayaran dalam mata uang lain, isi mata uang dan jumlah yang dibayar. Kurs boleh dikosongkan.",
      amountMismatch:
        "Jumlah tidak cocok dengan pembayaran pada kurs ini. Pembayaran ini melunasi {{amount}} {{currency}}.",
      bankCurrency:
        "Rekening bank ini dalam {{bankCurrency}}, bukan {{paymentCurrency}}. Pilih rekening atau mata uang yang sesuai.",
      amountPrecision:
        "Masukkan jumlah positif dengan paling banyak empat angka desimal.",
      changedMeanwhile:
        "Jumlah terbuka tagihan ini baru saja berubah. Muat ulang batch dan periksa lagi.",
      alreadySettled: "Tagihan ini sudah tidak punya jumlah terbuka.",
      overpayment: "Pembayaran melebihi jumlah terbuka tagihan.",
      writeOffIncomplete: "Pilih akun penghapusan dan isi alasannya.",
      writeOffWithAdvance:
        "Satu pembayaran bisa menghapus selisih atau menyimpan kelebihan, tidak keduanya.",
      writeOffNothingLeft:
        "Tidak ada yang perlu dihapus: pembayaran menutup jumlah terbuka.",
      writeOffLimit:
        "Selisih melebihi 5% dari total dokumen. Catat pembayaran sebagian saja.",
      discountAccount:
        "Akun {{code}} untuk potongan yang diterima dinonaktifkan. Aktifkan di bagan akun, lalu catat pembayaran lagi.",
      writeOffAccount:
        "Pilih akun aktif yang bisa diposting milik perusahaan ini untuk penghapusan. Akun bank, kas, piutang, utang, dan uang muka tidak diizinkan.",
      advanceAccount:
        "Perusahaan ini tidak punya akun uang muka pemasok yang aktif. Tambahkan akun bertipe Uang muka pemasok.",
      approvalPosting:
        "Bukukan jurnal persetujuan tagihan ini sebelum mencatat pembayaran.",
      paymentAccount:
        "Pilih akun bank atau kas yang aktif di perusahaan ini, atau akun setoran pribadi pemiliknya.",
      paymentPosting:
        "Periksa tanggal pembayaran, mata uang perusahaan, dan akun pembukuan.",
      validation: {
        title: "Kesalahan validasi",
        description: "Masukan tidak valid",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk membayar tagihan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Perlu peran akuntan atau admin",
      },
      conflict: {
        title: "Tagihan tidak bisa dibayar",
        description:
          "Hanya tagihan yang disetujui dengan jumlah terbuka yang bisa dibayar.",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal mencatat pembayaran",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Periksa koneksi Anda",
      },
      notFound: {
        title: "Tagihan tidak ditemukan",
        description: "Tagihan ini tidak ada",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Tagihan lunas",
      description: "Tidak ada lagi yang perlu dibayar untuk tagihan ini.",
    },
    response: {
      amountPaid: "Sudah dibayar",
      openAmount: "Masih terbuka",
      discount: "Potongan diambil",
      discountMissed: "Potongan tidak diambil",
      discountUntil: "Potongan sampai",
      writtenOff: "Dihapus",
      advance: "Uang muka pemasok",
      status: "Status",
      paidAt: "Dibayar pada",
    },
    widget: {
      openBill: "Buka tagihan ini",
      pickAccount: "Pilih rekening",
      special: "Membayar jumlah atau mata uang lain?",
      reviewPayment: "Catat pembayaran",
      bookingSummary:
        "Pembayaran sebesar {{amount}} akan dicatat untuk {{bill}}.",
      fxSection: "Mata uang lain",
      fxHint:
        "Isi hanya jika Anda membayar dalam mata uang selain mata uang tagihan.",
      convertedAmount: "Melunasi {{amount}} dari tagihan",
      rateHint: "1 {{from}} = {{rate}} {{to}}",
      rateMissing: "Belum ada kurs tersimpan untuk tanggal ini. Isi kursnya.",
      discountTaken: "Diskon {{amount}} dipotong.",
      discountOffer: "Bayar {{amount}} sampai {{date}}",
      partialRecorded:
        "Pembayaran sebagian tercatat. Masih terbuka {{amount}}.",
      openAmount: "{{amount}} terbuka",
      difference: "Selisih",
      back: "Kembali",
      details: "Rincian pembayaran",
      loadingBill: "Memuat tagihan…",
      retry: "Coba lagi",
      submit: "Catat pembayaran",
      paid: "Pembayaran {{amount}} ke {{supplier}} sudah dicatat.",
      paymentRecorded: "Pembayaran tercatat",
    },
  },
  enums: {
    billStatus: {
      DRAFT: "Draf",
      RECEIVED: "Diterima",
      APPROVED: "Disetujui",
      PAID: "Lunas",
      DISPUTED: "Disengketakan",
      VOIDED: "Dibatalkan",
    },
  },
  accountNodeId: {
    label: "Dibayar dari",
    description:
      "Akun bank atau kas perusahaan, atau uang pribadi pemilik jika ia membayar sendiri. Kosongkan untuk memakai akun pembayaran bawaan.",
  },
  paidAt: {
    label: "Tanggal pembayaran",
    description: "Tanggal saat pembayaran dilakukan",
    placeholder: "2024-01-31",
  },
  amount: {
    label: "Jumlah dibayar",
    description: "Kosongkan untuk membayar seluruh jumlah terbuka.",
    placeholder: "0,00",
  },
  writeOffAccountId: {
    label: "Akun penghapusan selisih",
    description:
      "Akun untuk selisih, misalnya biaya bank atau diskon pembayaran awal yang Anda berikan. Kosongkan jika sisanya tetap terbuka.",
  },
  reference: {
    label: "Berita transfer",
    description:
      "Teks pada transfer. Tersimpan di jurnal supaya pembayarannya mudah Anda temukan.",
    placeholder: "Opsional",
  },
  writeOffReason: {
    label: "Alasan penghapusan",
    description:
      "Tampil di jurnal, misalnya biaya bank atau diskon 2% karena bayar lebih awal.",
    placeholder: "Biaya bank",
  },
  overpaymentAsAdvance: {
    label: "Simpan kelebihan sebagai uang muka pemasok",
    description:
      "Mencatat jumlah di atas saldo terbuka sebagai uang muka untuk tagihan berikutnya dari pemasok ini.",
  },
  paymentCurrency: {
    label: "Mata uang pembayaran",
    description:
      "Mata uang yang Anda pakai untuk membayar, jika berbeda dari tagihan. Kosongkan untuk mata uang tagihan.",
    placeholder: "EUR",
  },
  paymentAmount: {
    label: "Jumlah dalam mata uang pembayaran",
    description:
      "Jumlah yang keluar dari rekening Anda dalam mata uang pembayaran.",
    placeholder: "0.00",
  },
  exchangeRate: {
    label: "Kurs",
    description:
      "Nilai 1 unit mata uang pembayaran dalam mata uang tagihan. Kosongkan untuk memakai kurs tersimpan pada tanggal pembayaran.",
    placeholder: "1,10",
  },
  requestKey: {
    label: "Kunci permintaan",
    description:
      "Kirim kunci yang sama untuk mengulang tanpa mencatat dua kali. Pakai kunci baru untuk permintaan berikutnya.",
  },
};
