import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  vatReview: {
    action: "Tinjau PPN pemasok",
    useSupplierVat: "Gunakan PPN pada faktur pemasok",
    help: "Pilih PPN pada faktur atau PPN yang dipungut sendiri berdasarkan pembayaran bank. Peninjauan ini tidak memberikan hak pengkreditan pajak masukan.",
    reason: "Alasan perlakuan pajak",
    reasonRequired: "Masukkan alasan perlakuan pajak ini.",
    unavailable:
      "Peninjauan memerlukan faktur ber-PPN yang terhubung dengan pembayaran bank yang sudah dibukukan.",
    save: "Simpan peninjauan PPN",
    saved: "Peninjauan PPN disimpan.",
  },
  approvalIntent: "Tindakan untuk tagihan",
  statusChanged:
    "Status tagihan berubah. Buka kembali tagihan dan periksa status terbarunya.",
  approveNow: "Langsung setujui",
  approveNowHelp:
    "Membukukan draf dalam satu langkah, bukan hanya mencatat bahwa tagihan sudah tiba.",
  receiveOnly: "Hanya tandai sudah diterima",
  receiveBill: "Tandai tagihan diterima",
  supplierDocument: {
    confirmMissing: "Konfirmasi tidak ada dokumen pemasok",
    confirmSeparate: "Konfirmasi ini biaya terpisah",
    missingHelp:
      "Periksa bukti bank. Persetujuan akan mencatat biaya bruto tanpa PPN yang dapat dikreditkan.",
    required:
      "Tautkan dokumen pemasok atau konfirmasi bahwa dokumen tidak tersedia. Persetujuan hanya dari bukti bank memerlukan nominal bruto terverifikasi dan tanpa entri PPN.",
    possibleDuplicate:
      "Ada draf bank atau dokumen pemasok dengan rincian yang cocok. Tautkan dokumennya atau konfirmasi bahwa ini biaya terpisah.",
  },
  threeWayMatch: {
    accept: "Terima selisih harga dengan pesanan pembelian",
    acceptHelp:
      "Harga tagihan berbeda lebih dari 2% dari harga pesanan. Cek dulu dengan pemasok.",
    foreignLine:
      'Baris "{{line}}" merujuk ke baris pesanan milik perusahaan atau mata uang lain.',
    quantity:
      'Baris "{{line}}" menagih lebih banyak dari yang diterima dan belum ditagih. Catat penerimaan barang dulu atau kurangi jumlahnya.',
    price:
      'Baris "{{line}}" berbeda lebih dari 2% dari harga pesanan. Konfirmasi selisih harga untuk menyetujui.',
    missingRate:
      "Kurs mata uang tagihan pada tanggal tagihan belum ada. Tambahkan kurs lalu setujui lagi.",
    priceDifferenceLine: "Selisih harga: {{line}}",
  },
  reverseCharge: {
    automatic:
      "Pemasok ini diatur untuk pungut sendiri PPN Jerman 19%. Periksa tanggal pajak dan dasar dalam EUR jika diperlukan.",
    eurBase: "Dasar pengenaan pajak dalam EUR sesuai kurs § 16 ayat 6 UStG",
    taxDate:
      "Tanggal pelaporan PPN menurut § 13b jika berbeda dari tanggal tagihan",
    review:
      "Periksa negara pemasok. Jika faktur mencantumkan pajak, masukkan dasar pengenaan dan tarif yang sudah diperiksa.",
    title: "Reverse charge (opsional)",
    base: "Dasar pengenaan pajak dalam mata uang tagihan",
    rate: "Tarif PPN (%)",
    help: "Untuk tagihan usaha kecil Jerman yang diterima, isi kedua nilai ini hanya setelah memastikan reverse charge berlaku. Biaya akan dibukukan sebagai beban dan utang PPN.",
    invalid:
      "Masukkan dasar pengenaan dan tarif yang sudah dipastikan pada tagihan yang diterima di bawah skema usaha kecil Jerman.",
    cost: "PPN reverse-charge yang tidak dapat dikreditkan",
  },
  existingBooking: {
    title: "Pembayaran sudah dicatat",
    choice: "Pembayaran bank untuk faktur ini",
    choiceHelp:
      "Beberapa pembayaran yang sudah dicatat cocok dengan faktur ini. Pilih yang benar.",
    chooseRequired:
      "Ada beberapa pembayaran tercatat yang cocok. Pilih satu, lalu setujui lagi.",
    choiceUnavailable:
      "Pembayaran itu tidak lagi cocok dengan faktur. Muat ulang tagihan dan pilih lagi.",
    onApproval:
      "Dibayar {{date}} ({{amount}}) dan sudah dicatat dari bank. Persetujuan melampirkan faktur ini ke jurnal itu sebagai bukti. Tidak ada yang dicatat dua kali.",
    linkedResult:
      "Faktur dilampirkan ke pembayaran {{date}} ({{amount}}). Tanpa jurnal baru.",
    pick: "{{date}} · {{amount}} · {{counterparty}}",
  },
  tags: { payment: "pembayaran", bill: "tagihan", ap: "utang-usaha" },
  enums: {
    billSettlement: {
      LEDGER: "Dicatat sebagai tagihan pemasok",
      EXISTING_BOOKING: "Dilampirkan ke jurnal bank",
    },
    billStatus: {
      DRAFT: "Draf",
      RECEIVED: "Diterima",
      APPROVED: "Disetujui",
      PAID: "Lunas",
      DISPUTED: "Disengketakan",
      VOIDED: "Dibatalkan",
    },
  },
  post: {
    title: "Setujui tagihan",
    titleShort: "Setujui tagihan",
    description:
      "Memperbarui status tagihan pemasok yang masih draf atau sudah diterima.",
    billId: { label: "ID tagihan", description: "Tagihan yang akan disetujui" },
    errors: {
      existingPosting:
        "Rekonsiliasi posting yang sudah ada untuk tagihan ini sebelum menyetujuinya.",
      lineTotalsReview:
        "Baris tagihan berbeda dari total neto, PPN, atau bruto yang tercatat. Tinjau dokumen pemasok asli sebelum menyetujui.",
      billLines:
        "Tambahkan baris tagihan dengan total positif dan gunakan akun beban aktif dari perusahaan ini.",
      posting:
        "Periksa total tagihan, mata uang perusahaan, periode akuntansi, dan akun posting.",
      validation: {
        title: "Kesalahan validasi",
        description: "ID tagihan tidak valid",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk menyetujui tagihan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Perlu peran Akuntan atau Admin",
      },
      conflict: {
        title: "Sudah disetujui",
        description: "Tagihan ini sudah disetujui atau lunas",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal menyetujui tagihan",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan yang tidak terduga",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Periksa koneksi Anda",
      },
      notFound: {
        title: "Tagihan tidak ditemukan",
        description: "Tagihan ini tidak ada",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Masih ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Tagihan disetujui",
      description: "Status tagihan berhasil diperbarui",
    },
    response: {
      status: "Status baru",
      journalEntryId: "ID entri jurnal",
    },
    widget: {
      back: "Kembali",
      submit: "Setujui tagihan",
      confirmTitle: "Setujui tagihan ini?",
      confirmDescription:
        "Tagihan dicatat sebagai biaya, lalu siap dibayar. Tidak ada uang yang dikirim.",
      confirmButton: "Ya, setujui",
      cancelButton: "Batal",
      approved: "Status tagihan diperbarui",
    },
  },
};
