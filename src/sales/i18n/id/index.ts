import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "Posisi",
    positionNumberHelp: "Nomor posisi, misalnya 01.020.",
    section: "Bagian",
    sectionHelp: "Bagian tempat baris ini berada.",
    unit: "Satuan",
    unitHelp:
      "Satuan jumlah sebagai kode UN/ECE: H87 buah, HUR jam, DAY hari, MTR meter, MTK meter persegi, MTQ meter kubik, KGM kg, TNE ton, LTR liter, KMT km, SET set, LS borongan, C62 unit.",
  },
  figureNames: {
    matchingOrders: "Jumlah pesanan penjualan",
  },
  category: "Penjualan",
  tags: {
    sales: "Penjualan",
    order: "Pesanan penjualan",
    delivery: "Pengiriman",
    invoice: "Faktur",
  },
  enums: {
    deliveryKind: { delivery: "Pengiriman", return: "Retur" },
    returnSettlement: {
      credit: "Nota kredit",
      replace: "Kirim pengganti",
      stockOnly: "Hanya kembali ke stok",
    },
    saleStep: {
      deal: "Peluang",
      quote: "Penawaran harga",
      order: "Pesanan",
      delivery: "Pengiriman",
      return: "Retur",
      invoice: "Faktur",
      creditNote: "Nota kredit",
    },
    saleStepStatus: {
      running: "Berjalan",
      won: "Menang",
      lost: "Kalah",
      draft: "Draf",
      withCustomer: "Di tangan pelanggan",
      accepted: "Diterima",
      declined: "Ditolak",
      expired: "Kedaluwarsa",
      unpaid: "Terbuka",
      partlyPaid: "Dibayar sebagian",
      paid: "Lunas",
    },
    orderStatus: {
      draft: "Draf",
      confirmed: "Dikonfirmasi",
      partiallyDelivered: "Terkirim sebagian",
      delivered: "Terkirim",
      cancelled: "Dibatalkan",
    },
    invoiceStatus: {
      nothing: "Belum ada yang ditagih",
      toInvoice: "Siap ditagih",
      partiallyInvoiced: "Ditagih sebagian",
      invoiced: "Ditagih penuh",
    },
    invoiceKind: {
      regular: "Faktur",
      downPayment: "Faktur uang muka",
    },
    invoiceMode: {
      delivered: "Jumlah terkirim",
      downPayment: "Uang muka",
      lines: "Jumlah pilihan",
    },
  },
  errors: {
    stockShort:
      "{{product}}: Anda ingin mengirim {{needed}}, tetapi di {{warehouse}} hanya tersedia {{available}}.",
    stockShortElsewhere:
      "{{product}}: Anda ingin mengirim {{needed}}, tetapi di {{warehouse}} hanya tersedia {{available}}. {{other}} punya {{otherAvailable}}. Pilih gudang itu atau kirim lebih sedikit.",
    overReturn:
      "Anda hanya bisa menerima kembali barang yang sudah diterima pelanggan dan belum dikembalikan.",
    returnReplay: "ID retur ini sudah dipakai dengan jumlah lain.",
    returnDraftInvoice:
      "Barang ini ada di draf faktur. Terbitkan fakturnya dulu atau hapus drafnya.",
    returnNoInvoice:
      'Tidak ada faktur yang cocok dengan barang ini. Pilih "Hanya kembali ke stok" dan buat nota kredit dari fakturnya.',
    validation: {
      title: "Periksa pesanan",
      description: "Ada data yang kosong atau di luar batas.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk mengelola pesanan penjualan.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description:
        "Peran Anda di perusahaan ini tidak mengizinkan tindakan ini.",
    },
    notFound: {
      title: "Pesanan tidak ditemukan",
      description: "Pesanan tidak ada atau milik perusahaan lain.",
    },
    conflict: {
      title: "Tidak bisa pada status ini",
      description: "Pesanan sudah berubah. Muat ulang lalu coba lagi.",
    },
    server: {
      title: "Kesalahan server",
      description: "Pesanan gagal disimpan. Coba lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan. Coba lagi.",
    },
    network: {
      title: "Tidak ada koneksi",
      description: "Periksa koneksi Anda lalu coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan Anda dulu.",
    },
    invalidReference:
      "Pelanggan, alamat pengiriman, gudang, atau produk bukan milik perusahaan ini.",
    invalidLine:
      "Setiap baris wajib punya deskripsi, jumlah di atas 0, harga 0 atau lebih, diskon 0 sampai 100 % dan tarif pajak 0 sampai 100 %.",
    invalidCurrency: "Mata uang ini tidak didukung untuk faktur.",
    notDraft: "Hanya pesanan draf yang bisa diubah.",
    notOpen:
      "Konfirmasi pesanan dulu. Pesanan yang dibatalkan tidak bisa dikirim atau ditagih.",
    noLines: "Tambahkan minimal satu baris sebelum konfirmasi.",
    cancelBlocked:
      "Barang sudah dikirim atau ditagih. Pesanan tidak bisa dibatalkan lagi.",
    overDelivery:
      "Anda tidak bisa mengirim lebih dari sisa jumlah di baris ini.",
    noWarehouse: "Pilih gudang asal pengiriman barang.",
    insufficientStock: "Stok di gudang tidak cukup untuk pengiriman ini.",
    noCogsAccounts:
      "Siapkan akun harga pokok penjualan (HPP) dan akun persediaan sebelum mengirim barang stok.",
    posting: "HPP gagal dibukukan. Pastikan periode akuntansi masih terbuka.",
    nothingToInvoice: "Belum ada yang siap ditagih di pesanan ini.",
    overInvoice: "Anda tidak bisa menagih lebih dari sisa jumlah di baris ini.",
    downPaymentInvalid:
      "Isi persentase uang muka di atas 0 atau nominal tetap di atas 0, jangan keduanya.",
    downPaymentTooLarge: "Total uang muka akan melebihi sisa nilai pesanan.",
    finalNotPositive:
      "Setelah dipotong uang muka, faktur ini bernilai 0 atau kurang. Tagih jumlah yang lebih besar.",
    deliveryReplay:
      "ID pengiriman ini sudah dipakai dengan jumlah yang berbeda.",
  },
  fields: {
    returnId: {
      label: "ID retur",
      description:
        "Kirim ID yang sama untuk mengulang retur tanpa mencatatnya dua kali.",
    },
    returnLines: {
      label: "Jumlah yang dikembalikan",
      description: "Baris pesanan dan jumlah yang dikembalikan pelanggan.",
    },
    returnReason: {
      label: "Alasan",
      description: "Tercetak di nota kredit.",
      placeholder: "mis. Tergores saat tiba",
    },
    settlement: {
      label: "Apa yang didapat pelanggan?",
      description: "Nota kredit, barang pengganti, atau tidak ada.",
    },
    returnWarehouseId: {
      label: "Kembali ke",
      description: "Kosongkan agar barang kembali ke gudang asalnya.",
    },
    recordType: {
      label: "Jenis dokumen",
      description: "Dokumen tempat Anda mulai.",
    },
    recordId: {
      label: "Dokumen",
      description: "ID dokumen tempat Anda mulai.",
    },
    companyId: {
      label: "Perusahaan",
      description: "Perusahaan yang menjual.",
      placeholder: "Pilih perusahaan",
    },
    orderId: {
      label: "Pesanan penjualan",
      description: "Pesanan yang sedang diproses.",
    },
    partnerId: {
      label: "Pelanggan",
      description: "Pelanggan dari daftar kontak Anda.",
      placeholder: "Pilih pelanggan",
    },
    deliveryPartnerId: {
      label: "Alamat pengiriman",
      description:
        "Kirim ke alamat lain milik pelanggan. Jika kosong, dikirim ke alamat pelanggan.",
      placeholder: "Sama dengan pelanggan",
    },
    projectId: {
      label: "Proyek",
      description: "Pekerjaan yang terkait",
      placeholder: "Pilih proyek",
    },
    warehouseId: {
      label: "Dikirim dari",
      description: "Gudang yang mengirim barang stok.",
      placeholder: "Pilih gudang",
    },
    currency: {
      label: "Mata uang",
      description:
        "Mata uang harga dan faktur. Jika kosong, memakai mata uang perusahaan.",
      placeholder: "Mata uang perusahaan",
    },
    commitmentDate: {
      label: "Tanggal kirim",
      description: "Tanggal yang dijanjikan ke pelanggan.",
      placeholder: "Pilih tanggal",
    },
    customerReference: {
      label: "Referensi pelanggan",
      description: "Nomor PO dari pelanggan, dicetak di faktur.",
      placeholder: "mis. PO 4711",
    },
    paymentTermsDays: {
      label: "Termin pembayaran (hari)",
      description:
        "Jumlah hari sampai faktur jatuh tempo. Jika kosong, memakai termin pelanggan.",
      placeholder: "mis. 30",
    },
    notes: {
      label: "Catatan",
      description: "Catatan internal untuk pesanan.",
      placeholder: "Opsional",
    },
    lines: {
      replaceDescription:
        "Daftar baris baru yang lengkap. Kosongkan untuk mempertahankan baris tersimpan.",
      label: "Baris",
      description:
        "Produk atau jasa dengan jumlah, harga, diskon, dan tarif pajak.",
    },
    lineId: {
      label: "Baris",
      description: "Baris pesanan.",
    },
    productId: {
      label: "Produk",
      description: "Produk dari katalog. Produk fisik keluar dari stok.",
      placeholder: "Baris teks bebas",
    },
    description: {
      label: "Deskripsi",
      description: "Teks yang tampil di pesanan dan faktur.",
      placeholder: "mis. Meja kayu jati 180 cm",
    },
    quantity: {
      label: "Jumlah",
      description: "Unit yang dipesan.",
      placeholder: "1",
    },
    unitPrice: {
      label: "Harga satuan",
      description:
        "Harga bersih per unit sebelum diskon. Setelah memilih produk, kosongkan untuk memakai daftar harga pelanggan.",
      placeholder: "0.00",
    },
    discountPercent: {
      label: "Diskon %",
      description: "Diskon baris dalam persen, dihitung sebelum pajak.",
      placeholder: "0",
    },
    taxRate: {
      label: "Tarif pajak",
      description: "Tarif PPN dalam desimal, mis. 0.11 untuk 11 %.",
      placeholder: "0.11",
    },
    status: {
      label: "Status",
      description: "Status pengiriman pesanan.",
      placeholder: "Semua status",
    },
    invoiceStatus: {
      label: "Penagihan",
      description: "Seberapa banyak pesanan yang sudah ditagih.",
      placeholder: "Semua",
    },
    search: {
      label: "Cari",
      description: "Nomor pesanan, pelanggan, atau referensi pelanggan.",
      placeholder: "Cari pesanan",
    },
    page: { label: "Halaman", description: "Nomor halaman." },
    pageSize: { label: "Per halaman", description: "Pesanan per halaman." },
    deliveryId: {
      label: "ID pengiriman",
      description:
        "Kirim ID yang sama lagi untuk mengulang pengiriman tanpa duplikat.",
    },
    deliveryLines: {
      label: "Jumlah yang dikirim",
      description: "Baris pesanan dan jumlah yang dikirim sekarang.",
    },
    mode: {
      label: "Yang ditagih",
      description: "Jumlah terkirim, uang muka, atau jumlah pilihan.",
    },
    downPaymentPercent: {
      label: "Uang muka %",
      description: "Persen dari nilai bersih pesanan.",
      placeholder: "mis. 30",
    },
    downPaymentAmount: {
      label: "Nominal uang muka",
      description:
        "Nominal bersih tetap sebelum pajak, dibagi sesuai tarif pajak pesanan.",
      placeholder: "mis. 500",
    },
    invoiceLines: {
      label: "Jumlah yang ditagih",
      description: "Baris pesanan dan jumlah yang ditagih sekarang.",
    },
    dueDate: {
      label: "Jatuh tempo",
      description: "Jika kosong, memakai termin pembayaran pesanan.",
      placeholder: "Pilih tanggal",
    },
  },
  response: {
    returnNumber: "Retur",
    creditNotes: "Nota kredit",
    steps: "Langkah",
    id: "ID pesanan",
    orderNumber: "Pesanan",
    partnerName: "Pelanggan",
    status: "Status",
    invoiceStatus: "Penagihan",
    orderDate: "Tanggal pesanan",
    commitmentDate: "Tanggal kirim",
    currency: "Mata uang",
    subtotal: "DPP",
    taxAmount: "Pajak",
    total: "Total",
    createdAt: "Dibuat",
    customerReference: "Referensi pelanggan",
    projectName: "Proyek",
    warehouseName: "Dikirim dari",
    deliveryPartnerName: "Alamat pengiriman",
    paymentTermsDays: "Termin pembayaran (hari)",
    estimateId: "Penawaran",
    lines: "Baris",
    deliveries: "Pengiriman",
    invoices: "Faktur",
    deliveryNumber: "Surat jalan",
    deliveryId: "ID pengiriman",
    journalEntryId: "Jurnal",
    totalCogs: "HPP",
    invoiceId: "ID faktur",
    invoiceAmount: "Total faktur",
    invoiceKind: "Jenis",
    lineCount: "Baris",
    canWrite: "Bisa mengubah",
    canInvoice: "Bisa menagih",
  },
  orderCreate: {
    title: "Pesanan baru",
    titleShort: "Pesanan baru",
    description:
      "Isi apa yang dipesan pelanggan, lengkap dengan harga, diskon, dan pajak. Pesanan tetap draf sampai Anda mengonfirmasinya.",
    success: {
      title: "Pesanan dibuat",
      description: "Draf pesanan sudah tersimpan.",
    },
    widget: {
      more: "Detail lainnya",
      addLine: "Tambah baris",
      removeLine: "Hapus",
      submit: "Buat pesanan",
      openOrder: "Buka pesanan",
      back: "Kembali",
      lineTotal: "Bersih baris",
    },
  },
  orderList: {
    title: "Pesanan penjualan",
    titleShort: "Pesanan",
    description:
      "Pesanan penjualan per pelanggan, status pengiriman, dan status penagihan.",
    success: {
      title: "Pesanan dimuat",
      description: "Daftar pesanan sudah terbaru.",
    },
    widget: {
      newOrder: "Pesanan baru",
      empty: "Belum ada pesanan penjualan.",
      emptyFiltered: "Tidak ada pesanan yang cocok dengan filter ini.",
      clearFilters: "Hapus filter",
      loading: "Memuat pesanan",
      back: "Kembali",
      order: "pesanan",
      orders: "pesanan",
      toInvoice: "Siap ditagih",
      presetDrafts: "Draf",
      presetToDeliver: "Siap dikirim",
      presetToInvoice: "Siap ditagih",
      colOrder: "Pesanan",
      colDate: "Tanggal",
      colTotal: "Total",
      colStatus: "Status",
      retry: "Coba lagi",
    },
  },
  orderGet: {
    title: "Pesanan penjualan",
    titleShort: "Pesanan",
    description:
      "Satu pesanan penjualan dengan baris, pengiriman, dan fakturnya.",
    success: {
      title: "Pesanan dimuat",
      description: "Pesanan sudah terbaru.",
    },
    widget: {
      takeBack: "Terima barang kembali",
      colReturned: "Dikembalikan",
      openQuote: "Buka penawaran",
      nextConfirm:
        "Konfirmasi pesanan. Setelah itu Anda bisa mengirim dan menagihnya.",
      nextAddLine: "Tambahkan baris pertama.",
      nextDeliver: "Masih ada barang yang harus dikirim.",
      nextInvoice: "Pelanggan memegang barang yang belum masuk faktur.",
      nextIssue: "Draf faktur belum diterbitkan.",
      nextPayment: "Pelanggan masih berutang {{amount}} kepada Anda.",
      select: "Buka pesanan",
      back: "Kembali",
      edit: "Ubah",
      addLine: "Tambah baris",
      removeLine: "Hapus",
      confirm: "Konfirmasi pesanan",
      cancel: "Batalkan pesanan",
      deliver: "Kirim",
      invoice: "Buat faktur",
      tabLines: "Baris",
      tabDeliveries: "Pengiriman",
      tabInvoices: "Faktur",
      noLines: "Belum ada baris. Tambahkan produk atau jasa pertama.",
      noDeliveries: "Belum ada yang dikirim.",
      noInvoices: "Belum ada faktur.",
      colDescription: "Deskripsi",
      colQuantity: "Jml",
      colPrice: "Harga satuan",
      colDiscount: "Disk.",
      colTax: "Pajak",
      colNet: "Bersih",
      colDelivered: "Terkirim",
      colInvoiced: "Ditagih",
      customer: "Pelanggan dan pengiriman",
      orderDetails: "Pesanan",
      deliveryDetails: "Pengiriman",
      fromQuote: "Dari penawaran",
      openInvoice: "Buka faktur",
      printDeliveryNote: "Cetak surat jalan",
      deliveryNote: "Surat jalan",
      deliveredOn: "Dikirim pada",
      cogs: "HPP dibukukan",
      shipTo: "Kirim ke",
      signature: "Diterima oleh (nama, tanda tangan, tanggal)",
      noValue: "-",
    },
  },
  orderUpdate: {
    title: "Ubah pesanan penjualan",
    titleShort: "Ubah pesanan",
    description:
      "Ubah pelanggan, tanggal, termin, atau catatan pada pesanan draf.",
    success: {
      title: "Pesanan disimpan",
      description: "Perubahan Anda sudah tersimpan.",
    },
    widget: {
      submit: "Simpan perubahan",
      back: "Kembali ke pesanan",
      blocked: "Hanya pesanan draf yang bisa diubah.",
    },
  },
  orderLineAdd: {
    title: "Tambah baris pesanan",
    titleShort: "Tambah baris",
    description: "Tambahkan baris produk atau jasa ke pesanan draf.",
    success: {
      title: "Baris ditambahkan",
      description: "Total pesanan sudah diperbarui.",
    },
    widget: {
      submit: "Tambah baris",
      back: "Kembali ke pesanan",
    },
  },
  orderLineRemove: {
    title: "Hapus baris pesanan",
    titleShort: "Hapus baris",
    description: "Hapus satu baris dari pesanan draf.",
    success: {
      title: "Baris dihapus",
      description: "Total pesanan sudah diperbarui.",
    },
    widget: {
      consequence: "Baris dihapus dan total dihitung ulang.",
      submit: "Hapus baris",
    },
  },
  orderConfirm: {
    title: "Konfirmasi pesanan",
    titleShort: "Konfirmasi",
    description:
      "Konfirmasi pesanan draf. Baris dikunci dan pesanan siap dikirim serta ditagih.",
    success: {
      title: "Pesanan dikonfirmasi",
      description: "Sekarang pesanan bisa dikirim dan ditagih.",
    },
    widget: {
      consequence:
        "Baris dan harga dikunci. Pengiriman dan penagihan bisa dimulai.",
      blocked:
        "Hanya pesanan draf dengan minimal satu baris yang bisa dikonfirmasi.",
    },
  },
  orderCancel: {
    title: "Batalkan pesanan",
    titleShort: "Batalkan",
    description: "Batalkan pesanan yang belum punya pengiriman maupun faktur.",
    success: {
      title: "Pesanan dibatalkan",
      description: "Pesanan tetap ada di daftar dengan status dibatalkan.",
    },
    widget: {
      consequence:
        "Pesanan ditutup. Belum ada yang dikirim atau ditagih, jadi stok dan pembukuan tidak berubah.",
      blocked:
        "Barang sudah dikirim atau ditagih, jadi pesanan tidak bisa dibatalkan.",
    },
  },
  orderDeliver: {
    title: "Kirim barang",
    titleShort: "Kirim",
    description:
      "Kirim seluruh atau sebagian sisa jumlah. Stok keluar dari gudang dan HPP dibukukan.",
    success: {
      title: "Pengiriman dicatat",
      description: "Stok keluar dan HPP sudah dibukukan.",
    },
    widget: {
      inStock: "di stok",
      open: "sisa",
      submit: "Catat pengiriman",
      nothingOpen: "Semua barang di pesanan ini sudah dikirim.",
      consequence: "Barang keluar dari stok. Pembukuannya dibuat otomatis.",
    },
  },
  orderReturn: {
    title: "Terima barang kembali",
    titleShort: "Retur",
    description:
      "Terima kembali barang yang sudah dikirim. Barang masuk stok lagi dan pelanggan mendapat nota kredit atau pengganti.",
    success: {
      title: "Barang diterima kembali",
      description: "Stok dan pesanan sudah sesuai lagi.",
    },
    widget: {
      origin: "Gudang asalnya",
      submit: "Terima barang kembali",
      open: "di tangan pelanggan",
      nothingOpen:
        "Tidak ada barang dari pesanan ini di pelanggan yang bisa Anda terima kembali.",
      openCreditNote: "Buka nota kredit",
      consequenceCredit:
        "Barang kembali ke stok. Bagian yang sudah difakturkan dibuatkan nota kredit.",
      consequenceReplace:
        "Barang kembali ke stok. Di pesanan statusnya terbuka lagi supaya Anda bisa mengirim pengganti.",
      consequenceStock:
        "Barang kembali ke stok. Pelanggan tidak mendapat nota kredit.",
    },
  },
  saleTrail: {
    title: "Alur penjualan",
    titleShort: "Alur",
    description:
      "Menampilkan semua dokumen penjualan secara berurutan: peluang, penawaran, pesanan, pengiriman, faktur, dan nota kredit.",
    success: {
      title: "Alur dimuat",
      description: "Semua dokumen penjualan ini ada di sini.",
    },
    widget: { heading: "Penjualan ini" },
  },
  orderInvoice: {
    title: "Buat faktur dari pesanan",
    titleShort: "Tagih",
    description:
      "Buat draf faktur untuk jumlah terkirim, uang muka, atau jumlah pilihan. Uang muka dipotong di faktur pelunasan.",
    success: {
      title: "Draf faktur dibuat",
      description: "Periksa lalu kirim dari halaman faktur.",
    },
    widget: {
      submit: "Buat draf faktur",
      openInvoice: "Buka faktur",
      open: "sisa",
      downPaymentDeduction: "Potongan uang muka",
      downPaymentLine: "Uang muka",
      downPaymentHint:
        "Isi persentase atau nominal bersih tetap. Pajak ditambahkan sesuai tarif pajak pesanan.",
      nothingOpen: "Belum ada yang bisa ditagih.",
    },
  },
  measurement: {
    rules: {
      none: "Kurangi setiap bukaan",
      vobPlaster:
        "VOB/C DIN 18350 plester: bukaan sampai 2,5 m² tidak dikurangi",
      vobPaint:
        "VOB/C DIN 18363 pengecatan: bukaan sampai 2,5 m² tidak dikurangi",
      vobTiles: "VOB/C DIN 18352 ubin: bukaan sampai 0,1 m² tidak dikurangi",
    },
    name: "Pengukuran lapangan",
    fields: {
      sheetId: "Lembar pengukuran",
      orderId: "Pesanan",
      orderIdHelp: "Pesanan penjualan yang posisinya Anda ukur",
      projectId: "Proyek",
      projectIdHelp: "Tanpa pesanan: ukur untuk semua pesanan proyek",
      title: "Nama lembar",
      titleHelp: "Misalnya lantai atau bagian bangunan",
      measuredOn: "Diukur pada",
      overMeasure: "Aturan bukaan",
      overMeasureHelp:
        "Pilih aturan VOB/C hanya jika kontrak memuat VOB/C. Berlaku untuk m² dan tidak bisa diubah nanti.",
      entryId: "Baris pengukuran",
      orderLineId: "Posisi",
      orderLineIdHelp:
        "Baris pesanan yang diukur. Kosongkan untuk posisi yang ditemukan di lokasi.",
      positionNumber: "Nomor posisi",
      description: "Apa yang diukur",
      unit: "Satuan",
      place: "Ruang atau tempat",
      placeExample: "Kamar mandi, dinding utara",
      formula: "Rumus",
      formulaHelp: "Misalnya 4,20 x 2,60. Koma atau titik bisa.",
      openings: "Bukaan yang dikurangi",
      openingsHelp: "Satu per tanda plus, misalnya 1,01 x 2,13 + 1,20 x 1,40",
    },
    response: {
      order: "Pesanan",
      project: "Proyek",
      customer: "Pelanggan",
      rows: "Baris",
      billedRows: "Baris yang ditagih",
      sheets: "Lembar pengukuran",
      positions: "Posisi",
      entries: "Baris pengukuran",
      quantity: "Jumlah",
      deducted: "Dikurangi",
      positionTotal: "Total posisi",
      filename: "Nama file",
      deleted: "Dihapus",
    },
    create: {
      title: "Lembar pengukuran baru",
      description: "Mulai pengukuran untuk pesanan atau proyek",
      submit: "Mulai mengukur",
      success: "Lembar dibuat",
    },
    list: {
      title: "Pengukuran lapangan",
      description: "Lembar pengukuran pesanan atau proyek",
      empty: "Belum ada yang diukur",
      loaded: "Lembar dimuat",
    },
    get: {
      title: "Lembar pengukuran",
      description: "Posisi dengan tempat, rumus, dan jumlah",
      loaded: "Lembar dimuat",
      add: "Ukur",
      pdf: "PDF untuk ditandatangani",
      delete: "Hapus lembar",
      none: "Belum ada baris. Ketuk Ukur untuk menambah yang pertama.",
      ordered: "Dipesan",
      measured: "Terukur",
      allSheets: "Semua lembar",
      billed: "Sudah ditagih",
      edit: "Ubah",
      remove: "Hapus",
      notDeducted: "Tidak dikurangi",
      outsideOrder: "Tidak ada di pesanan. Tambahkan ke pesanan untuk ditagih.",
    },
    entry: {
      title: "Ukur",
      editTitle: "Ubah baris",
      description: "Catat satu ukuran: tempat, rumus, dan bukaan",
      submit: "Simpan baris",
      success: "Tersimpan",
      newPosition: "Posisi lain",
      back: "Kembali ke lembar",
    },
    entryRemove: {
      title: "Hapus baris",
      description: "Hapus satu baris ukuran dari lembar",
      success: "Baris dihapus",
    },
    delete: {
      title: "Hapus lembar",
      description: "Hapus lembar pengukuran beserta barisnya",
      success: "Lembar dihapus",
      consequence: "Baris dan jumlahnya hilang permanen.",
    },
    pdf: {
      title: "PDF pengukuran",
      description: "Lembar dalam PDF dengan ruang dua tanda tangan",
      success: "PDF dibuat",
      download: "Unduh PDF",
    },
    formulaErrors: {
      empty: "{{field}}: isi angka atau rumus.",
      character:
        "{{field}}: “{{found}}” pada karakter {{position}} tidak dikenali.",
      number:
        "{{field}}: “{{found}}” bukan angka. Satu koma atau titik saja, tanpa pemisah ribuan.",
      incomplete: "{{field}}: angka di akhir belum ada.",
      bracket:
        "{{field}}: tanda kurung tidak berpasangan pada karakter {{position}}.",
      divideByZero:
        "{{field}}: pembagian dengan nol pada karakter {{position}}.",
      tooLarge: "{{field}}: rumus atau hasilnya terlalu besar.",
      notPositive:
        "Tidak ada sisa: pengurangan sama atau lebih besar dari ukuran.",
    },
    errors: {
      billedRow: "Baris ini ada di faktur. Batalkan faktur untuk mengubahnya.",
      orderOrProject: "Pilih pesanan atau proyek.",
      foreignLine: "Posisi ini bukan bagian pesanan atau proyek lembar.",
      descriptionRequired: "Tulis apa yang diukur atau pilih posisi.",
      nothingMeasured: "Belum ada yang diukur untuk pesanan ini.",
      belowInvoiced:
        "{{position}}: {{invoiced}} sudah ditagih, lebih dari {{measured}} yang diukur. Batalkan atau kreditkan faktur dulu.",
    },
    invoice: {
      mode: "Jumlah terukur",
      final: "Pengukuran sudah lengkap",
      finalHelp:
        "Posisi terukur dianggap lunas ditagih, meski di bawah pesanan, dan uang muka dikurangkan. Matikan untuk faktur sementara.",
      note: "Jumlah sesuai pengukuran:",
      noteLine: "{{position}}: terukur {{measured}}, dipesan {{ordered}}",
      now: "Ditagih sekarang",
      invoiced: "Sudah ditagih",
    },
  },
};
