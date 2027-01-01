import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    collectionSummary: "Nota kredit dalam daftar ini",
  },
  category: "Nota kredit pemasok",
  tags: {
    vendorCredit: "Nota kredit pemasok",
    ap: "Utang usaha",
  },
  enums: {
    status: {
      draft: "Draf",
      posted: "Diposting",
      voided: "Dibatalkan",
    },
    allocationKind: {
      bill: "Dipotong dari tagihan",
      refund: "Pengembalian dana",
    },
  },
  errors: {
    validation: {
      title: "Periksa nota kredit",
      description: "Ada data yang kosong atau di luar batas.",
    },
    network: {
      title: "Tidak ada koneksi",
      description: "Periksa koneksi Anda lalu coba lagi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk mengelola nota kredit pemasok.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description:
        "Peran Anda di perusahaan ini tidak mengizinkan tindakan ini.",
    },
    notFound: {
      title: "Nota kredit tidak ditemukan",
      description: "Nota kredit tidak ada atau milik perusahaan lain.",
    },
    server: {
      title: "Kesalahan server",
      description: "Nota kredit gagal disimpan. Coba lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan. Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan Anda terlebih dahulu.",
    },
    conflict: {
      title: "Tidak bisa pada status ini",
      description: "Nota kredit sudah berubah. Muat ulang lalu coba lagi.",
    },
    notDraft: "Hanya nota kredit berstatus draf yang bisa diubah.",
    notPosted: "Bukukan nota kredit terlebih dahulu.",
    noLines: "Tambahkan minimal satu baris dengan jumlah di atas 0.",
    supplierRequired: "Pilih pemasok atau isi nama pemasok.",
    vendorNotFound: "Pemasok ini bukan milik perusahaan.",
    billNotCreditable:
      "Nota kredit hanya bisa dibuat untuk tagihan pembelian yang sudah disetujui atau dibayar di perusahaan ini.",
    billLineMismatch: "Baris ini tidak ada di tagihan yang dikreditkan.",
    billLimit: "Kreditnya akan melebihi total tagihan.",
    lineLimit:
      "Ini akan mengkreditkan lebih dari sisa di baris tagihan (kuantitas atau jumlah).",
    unitPriceTooHigh:
      "Harga satuan yang dikreditkan tidak boleh lebih tinggi dari harga di tagihan.",
    invalidLine:
      "Setiap baris perlu deskripsi, kuantitas di atas 0, harga 0 atau lebih, dan tarif pajak 0 sampai 100 %.",
    accountRequired:
      "Baris tanpa baris tagihan perlu akun beban, persediaan, atau barang diterima.",
    invalidAccount:
      "Gunakan akun beban, persediaan, biaya dibayar di muka, aset tetap, atau barang diterima yang aktif di perusahaan ini.",
    invalidProduct: "Produk ini tidak ada di katalog perusahaan ini.",
    lineNotFound: "Baris ini tidak ada di nota kredit.",
    originalPosting:
      "Jurnal tagihan yang dikreditkan tidak bisa dibaca. Periksa jurnal tagihan tersebut.",
    missingRate:
      "Belum ada kurs untuk mata uang ini pada tanggal terbit. Tambahkan kurs terlebih dahulu.",
    posting:
      "Nota kredit gagal diposting. Pastikan periode akuntansi terbuka dan akunnya ada.",
    billNotOpen: "Tagihan ini sudah tidak punya sisa yang harus dilunasi.",
    vendorMismatch: "Tagihan ini milik pemasok lain.",
    currencyMismatch: "Tagihan ini dalam mata uang lain.",
    amountTooHigh: "Jumlahnya melebihi sisa nota kredit atau sisa tagihan.",
    amountInvalid: "Masukkan jumlah di atas 0 dengan maksimal 2 desimal.",
    refundAccount: "Pilih akun bank atau kas yang aktif di perusahaan ini.",
    liveAllocations:
      "Batalkan dulu pemotongan dan pengembalian dana dari nota kredit ini.",
    alreadyReversed: "Pemotongan ini sudah dibatalkan.",
    voidClosedPeriod:
      "Nota kredit ini dibukukan di periode yang sudah ditutup, jadi tidak bisa dibatalkan. Catat koreksinya sebagai tagihan atau nota kredit pemasok baru di periode berjalan.",
    noPeriod: "Tidak ada periode akuntansi terbuka untuk tanggal ini.",
    alreadyVoided: "Nota kredit ini sudah dibatalkan.",
  },
  fields: {
    companyId: {
      label: "Perusahaan",
      description: "Perusahaan yang menerima nota kredit.",
      placeholder: "Pilih perusahaan",
    },
    creditNoteId: {
      label: "Nota kredit",
      description: "Nota kredit dari pemasok.",
      placeholder: "Pilih nota kredit",
    },
    originalBillId: {
      label: "Tagihan yang dikreditkan",
      description:
        "Tagihan pemasok yang dikoreksi oleh nota kredit ini. Baris diambil dari tagihan tersebut.",
      placeholder: "Pilih tagihan",
    },
    vendorId: {
      label: "Pemasok",
      description: "Pemasok yang menerbitkan nota kredit.",
      placeholder: "Pilih pemasok",
    },
    supplierName: {
      label: "Nama pemasok",
      description: "Sesuai yang tertulis di nota kredit.",
      placeholder: "PT Pemasok Jaya",
    },
    supplierVatNumber: {
      label: "NPWP pemasok",
      description: "Nomor pajak pemasok, jika tercantum.",
      placeholder: "01.234.567.8-901.000",
    },
    creditNoteNumber: {
      label: "Nomor nota kredit",
      description: "Nomor dari pemasok di nota kredit.",
      placeholder: "NK-2026-014",
    },
    issueDate: {
      label: "Tanggal terbit",
      description: "Tanggal di nota kredit. Jurnal memakai tanggal ini.",
    },
    currency: {
      label: "Mata uang",
      description: "Mata uang nota kredit.",
      placeholder: "IDR",
    },
    reason: {
      label: "Alasan",
      description:
        "Kenapa pemasok memberi kredit: retur, potongan harga, rabat.",
      placeholder: "2 kursi diretur karena rusak",
    },
    lines: {
      label: "Baris",
      description:
        "Yang dikreditkan. Jika memilih tagihan, kosongkan untuk mengkreditkan semua sisa di tagihan itu.",
    },
    originalBillLineId: {
      label: "Baris tagihan",
      description: "Baris tagihan yang dikreditkan oleh baris ini.",
    },
    description: {
      label: "Deskripsi",
      description: "Yang dikreditkan.",
      placeholder: "Rabat Q4",
    },
    accountId: {
      label: "Akun",
      description:
        "Akun yang dikreditkan. Kosong pada baris tagihan: akun yang dipakai tagihan.",
      placeholder: "Pilih akun",
    },
    productId: {
      label: "Produk",
      description: "Produknya, jika ada.",
    },
    quantity: {
      label: "Kuantitas",
      description: "Jumlah unit yang dikreditkan.",
    },
    unitPrice: {
      label: "Harga satuan (neto)",
      description:
        "Harga neto per unit. Kosong pada baris tagihan: harga di tagihan.",
    },
    taxRate: {
      label: "Tarif PPN",
      description: "Dalam pecahan, 0,11 untuk 11 %.",
    },
    lineId: {
      label: "Baris",
      description: "Baris nota kredit yang akan dihapus.",
    },
    billId: {
      label: "Tagihan",
      description: "Tagihan terbuka dari pemasok dan mata uang yang sama.",
      placeholder: "Pilih tagihan",
    },
    amount: {
      label: "Jumlah",
      description: "Jumlah dalam mata uang nota kredit.",
    },
    accountNodeId: {
      label: "Di mana kamu menerima pengembalian dana?",
      description:
        "Pilih rekening bank atau kas. Jika dikosongkan, rekening bank utama akan digunakan.",
      placeholder: "Pilih rekening",
    },
    refundDate: {
      label: "Tanggal pengembalian",
      description: "Kapan dana masuk.",
    },
    allocationId: {
      label: "Pemotongan",
      description: "Pemotongan atau pengembalian dana yang akan dibatalkan.",
    },
    search: {
      label: "Cari",
      description: "Nomor nota kredit, pemasok, atau alasan.",
      placeholder: "Cari nota kredit",
    },
    status: {
      label: "Status",
      description: "Saring menurut status.",
      placeholder: "Semua status",
    },
    openOnly: {
      label: "Masih bersisa",
      description:
        "Hanya nota kredit yang sudah diposting dan masih punya sisa.",
    },
    page: {
      label: "Halaman",
      description: "Nomor halaman.",
    },
    pageSize: {
      label: "Per halaman",
      description: "Jumlah nota kredit per halaman.",
    },
  },
  response: {
    id: "ID",
    creditNoteNumber: "Nomor",
    supplierName: "Pemasok",
    supplierVatNumber: "NPWP",
    issueDate: "Tanggal",
    currency: "Mata uang",
    status: "Status",
    subtotal: "DPP",
    taxAmount: "PPN",
    total: "Total",
    remaining: "Sisa kredit di pemasok",
    allocated: "Sudah mengurangi tagihan",
    reason: "Alasan",
    originalBillOpen: "Sisa pada tagihan ini",
    openAfterPosting: "Sisa setelah dibukukan",
    originalBillNumber: "Tagihan yang dikreditkan",
    journalEntryNumber: "Jurnal",
    canWrite: "Bisa diubah",
    count: "Nota kredit",
    postedAt: "Diposting",
    voidedAt: "Dibatalkan",
    allocationKind: "Jenis",
    billNumber: "Tagihan",
    amount: "Jumlah",
    allocatedAt: "Tanggal",
    reversedAt: "Dibatalkan",
    billOpenAmount: "Sisa tagihan",
  },
  create: {
    title: "Nota kredit pemasok baru",
    titleShort: "Nota kredit baru",
    description:
      "Catat nota kredit pemasok yang terkait dengan tagihan atau berdiri sendiri, misalnya untuk rabat.",
    success: {
      title: "Nota kredit disimpan sebagai draf",
      description: "Periksa setiap baris, lalu bukukan nota kreditnya.",
    },
    widget: {
      fromBill: "Dari tagihan",
      free: "Item tambahan",
      billLines: "Baris tagihan",
      creditQuantity: "Jumlah yang dikreditkan",
      quantityLimit:
        "Masukkan paling banyak {{quantity}}, sesuai jumlah pada tagihan.",
      left: "Sisa",
      addLine: "Tambah baris",
      removeLine: "Hapus",
      needsAmount: "Isi jumlahnya dulu.",
      submit: "Simpan draf",
      openNote: "Buka nota kredit",
      back: "Kembali",
      emptyLinesHint: "Isi berapa unit yang dikreditkan pemasok.",
      amountQuestion: "Berapa yang dikreditkan pemasok?",
      more: "Mata uang dan nomor PPN",
      otherRate: "Tarif lain",
    },
  },
  update: {
    title: "Ubah nota kredit",
    titleShort: "Ubah",
    description: "Ubah nomor, tanggal, NPWP, atau alasan pada draf.",
    success: {
      title: "Nota kredit diperbarui",
      description: "Draf sudah disimpan.",
    },
    widget: {
      submit: "Simpan",
    },
  },
  lineAdd: {
    title: "Tambah baris nota kredit",
    titleShort: "Tambah baris",
    description: "Tambahkan baris ke draf nota kredit pemasok.",
    success: {
      title: "Baris ditambahkan",
      description: "Total sudah diperbarui.",
    },
    widget: {
      submit: "Tambah baris",
    },
  },
  lineRemove: {
    title: "Hapus baris nota kredit",
    titleShort: "Hapus baris",
    description: "Hapus baris dari draf nota kredit pemasok.",
    success: {
      title: "Baris dihapus",
      description: "Total sudah diperbarui.",
    },
    widget: {
      consequence: "Baris ini dihapus dari draf.",
      submit: "Hapus baris",
    },
  },
  post: {
    title: "Bukukan nota kredit",
    titleShort: "Bukukan",
    description:
      "Posting nota kredit: utang usaha berkurang, beban dan PPN masukan dibalik.",
    success: {
      title: "Nota kredit diposting",
      description: "Nota kredit sudah masuk pembukuan.",
    },
    widget: {
      consequence:
        "Saat dibukukan, kredit mengurangi sisa tagihan terkait. Jika masih ada kredit, kamu bisa mencatat pengembalian uang atau memakainya untuk tagihan lain yang belum lunas.",
      paidConsequence:
        "Tagihan ini sudah lunas. Setelah mencatat kredit, kamu bisa mencatat pengembalian uang atau memakai kredit untuk tagihan lain yang belum lunas.",
      stockHint:
        "Nota kredit tidak mengubah persediaan. Catat barang retur sebagai mutasi persediaan.",
      submit: "Bukukan",
    },
  },
  allocate: {
    title: "Potongkan kredit ke tagihan",
    titleShort: "Potong ke tagihan",
    description:
      "Potongkan sisa kredit ke tagihan terbuka dari pemasok yang sama.",
    success: {
      title: "Kredit dipotongkan ke tagihan",
      description: "Sisa tagihan berkurang.",
    },
    widget: {
      consequence:
        "Sisa tagihan berkurang sebesar ini. Tagihan dianggap lunas jika tidak ada sisa.",
      submit: "Potongkan",
    },
  },
  refund: {
    title: "Catat pengembalian dana dari pemasok",
    titleShort: "Pengembalian dana",
    description: "Pemasok sudah mentransfer sisa kredit kepada Anda.",
    success: {
      title: "Pengembalian dana dicatat",
      description: "Pengembalian uang tercatat di akun yang kamu pilih.",
    },
    widget: {
      reference: "Referensi pada rekening koran (opsional)",
      amountLimit: "Masukkan paling banyak {{amount}}.",
      account: "Uangnya diterima di mana?",
      chooseAccount: "Pilih rekening bank atau kas",
      consequence:
        "Pengembalian uang mengurangi kredit dari pemasok sebesar jumlah yang sama.",
      submit: "Catat pengembalian",
    },
  },
  void: {
    title: "Batalkan nota kredit",
    titleShort: "Batalkan",
    description:
      "Batalkan nota kredit. Nota yang sudah diposting mendapat jurnal pembalik.",
    success: {
      title: "Nota kredit dibatalkan",
      description: "Jurnalnya sudah dibalik.",
    },
    widget: {
      consequence:
        "Nota kredit tidak berlaku lagi dan pembukuannya dibatalkan. Batalkan dulu pemakaiannya pada tagihan dan pengembalian dananya.",
      submit: "Batalkan",
    },
  },
  allocationReverse: {
    title: "Batalkan pemakaian kredit ini",
    titleShort: "Batalkan",
    description:
      "Batalkan pemotongan ke tagihan atau pengembalian dana agar kreditnya bisa dipakai lagi.",
    success: {
      title: "Pemakaian dibatalkan",
      description: "Kreditnya bisa dipakai lagi.",
    },
    widget: {
      consequence:
        "Jika kredit dipakai untuk tagihan, tagihan itu terbuka lagi. Jika berupa pengembalian dana, pembukuan di rekening bank dibatalkan.",
      submit: "Batalkan",
    },
  },
  get: {
    title: "Nota kredit pemasok",
    titleShort: "Nota kredit",
    description:
      "Satu nota kredit pemasok beserta baris, pemotongan, dan jurnalnya.",
    success: {
      title: "Nota kredit dimuat",
      description: "Nota kredit sudah dimuat.",
    },
    widget: {
      select: "Buka",
      back: "Kembali",
      post: "Bukukan",
      edit: "Ubah",
      addLine: "Tambah baris",
      removeLine: "Hapus",
      void: "Batalkan",
      reverse: "Batalkan",
      supplierAction: "Apa yang dilakukan pemasok?",
      billSettled:
        "Tagihan ini sudah lunas. Kalau uangnya sudah masuk kembali ke rekeningmu, catat pengembaliannya di sini.",
      moneyReturned: "Catat pengembalian dana",
      creditApplied: "Memotong jumlah tagihan",
      openBill: "Buka tagihan",
      viewCost: "Lihat biaya tagihan sebenarnya",
      openJournal: "Buka jurnal",
      supplier: "Pemasok",
      document: "Nota kredit",
      tabLines: "Baris",
      tabAllocations: "Dipakai untuk",
      noLines: "Belum ada baris.",
      noAllocations: "Belum dipakai.",
      colDescription: "Deskripsi",
      colQuantity: "Kuantitas",
      colPrice: "Harga satuan",
      colTax: "PPN",
      colTotal: "Total",
      actualCost: "Biaya sebenarnya dari tagihan",
      returned:
        "Dana sebesar {{amount}} sudah kembali. Kredit yang masih bisa dipakai: {{remaining}}.",
      accountFromBill: "Kategori biaya yang sama dengan tagihan",
      noValue: "-",
      stockHint: "Nota kredit tidak mengubah persediaan.",
    },
  },
  list: {
    title: "Nota kredit pemasok",
    titleShort: "Nota kredit",
    description:
      "Nota kredit dari pemasok: yang sudah dipakai dan yang masih tersisa.",
    success: {
      title: "Nota kredit dimuat",
      description: "Daftar sudah dimuat.",
    },
    widget: {
      create: "Nota kredit baru",
      empty: "Belum ada nota kredit pemasok.",
      presetOpen: "Masih bersisa",
      presetDrafts: "Draf",
      noMatch: "Tidak ada nota kredit dengan status ini.",
    },
  },
  bill: {
    credited: "Dikreditkan",
    creditNotes: "Nota kredit",
    createCreditNote: "Buat nota kredit",
  },
};
