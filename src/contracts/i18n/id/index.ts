import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    profitabilityContracts: "Laba per kontrak",
    profitabilityMargin: "Margin kontrak",
    profitabilityCost: "Biaya kontrak",
    profitabilityRevenue: "Pendapatan dari kontrak",
    priceCheckDifferences: "Tagihan dan faktur yang berbeda dari kontrak",
    priceCheckAudit: "Status harga kontrak",
  },
  figures: {
    title: "Angka kontrak",
    monthlyOutgoingCosts: "Biaya pemasok bulanan",
    monthlyScope:
      "Total mencakup seluruh perusahaanmu. Pencarian dan penyaring tidak mengubahnya.",
    description:
      "Komitmen bulanan kepada pemasok dalam mata uang setiap kontrak. Kontrak aktif dan draf ditampilkan terpisah. Kontrak yang sudah berakhir tidak disertakan.",
    active: "Kontrak aktif",
    draft: "Draf kontrak",
    activeMissing: "Kontrak aktif tanpa nominal",
    draftMissing: "Draf tanpa nominal",
    range: "Periode",
  },
  enums: {
    kind: {
      customer: "Kontrak pelanggan",
      vendor: "Kontrak pemasok",
    },
    status: {
      draft: "Draf",
      active: "Berlaku",
      expired: "Kedaluwarsa",
      terminated: "Diputus",
    },
    action: {
      activate: "Tanda tangani dan aktifkan",
      renew: "Perpanjang",
      terminate: "Putus kontrak",
    },
    milestoneStatus: {
      open: "Terbuka",
      done: "Selesai",
      invoiced: "Sudah ditagih",
      cancelled: "Dibatalkan",
    },
    milestoneAction: {
      complete: "Tandai selesai",
      invoice: "Buat faktur",
      cancel: "Batalkan",
      reopen: "Buka kembali",
    },
    documentType: {
      invoice: "Faktur",
      bill: "Tagihan pemasok",
    },
    documentState: {
      draft: "Draf",
      open: "Belum lunas",
      paid: "Lunas",
      disputed: "Disengketakan",
      cancelled: "Dibatalkan",
    },
    expiry: {
      openEnded: "Tanpa batas waktu",
      running: "Berjalan",
      actNow: "Putuskan sekarang",
      noticePassed: "Batas pemberitahuan terlewat",
      ended: "Berakhir",
    },
    deviation: {
      above: "Di atas harga kontrak",
      below: "Di bawah harga kontrak",
      notInContract: "Tidak ada di kontrak",
    },
  },
  tags: {
    contracts: "kontrak",
  },
  revisions: {
    created: "Draf kontrak dibuat",
    activated: "Ditandatangani dan diaktifkan",
    termsChanged: "Ketentuan atau harga diubah",
    renewed: "Diperpanjang",
    autoRenewed: "Diperpanjang otomatis",
    expired: "Kedaluwarsa",
    terminated: "Diputus",
  },
  fields: {
    monthlyAmount: "Jumlah per bulan",
    search: "Cari kontrak",
    companyId: "Perusahaan",
    kind: "Jenis",
    status: "Status",
    needsAction: "Hanya kontrak yang perlu diputuskan",
    needsActionHint:
      "Batas pemberitahuan pemutusan jatuh dalam masa pengingat atau sudah terlewat.",
    contracts: "Kontrak",
    contractNumber: "Nomor",
    title: "Judul",
    titlePlaceholder: "mis. Hosting dan dukungan 2027",
    partner: "Pelanggan atau pemasok",
    partnerHint: "Kontak yang menjadi pihak dalam kontrak ini.",
    project: "Proyek",
    projectHint:
      "Opsional. Jam kerja, biaya, dan faktur proyek ini dihitung ke kontrak ini.",
    startDate: "Tanggal mulai",
    endDate: "Tanggal berakhir",
    endDateHint: "Kosongkan untuk kontrak tanpa batas waktu.",
    openEnded: "Tanpa batas waktu",
    datePlaceholder: "YYYY-MM-DD",
    noticeDays: "Masa pemberitahuan pemutusan (hari)",
    noticeDaysHint:
      "Berapa hari sebelum kontrak berakhir pemberitahuan pemutusan paling lambat harus disampaikan.",
    noticeDeadline: "Batas pemberitahuan pemutusan",
    reminderDays: "Ingatkan saya (hari sebelum batas)",
    reminderDaysHint:
      "Pemilik dan admin mendapat notifikasi sekian hari sebelum batas pemberitahuan pemutusan.",
    autoRenew: "Diperpanjang otomatis",
    autoRenewHint:
      "Tanpa pemberitahuan pemutusan, kontrak berlanjut satu periode lagi.",
    renewalMonths: "Periode perpanjangan (bulan)",
    currency: "Mata uang",
    currencyHint: "Kosong = mata uang perusahaan.",
    totalValue: "Nilai kontrak",
    totalValueHint:
      "Total yang disepakati untuk seluruh masa kontrak, jika ada.",
    tolerance: "Toleransi harga (%)",
    toleranceHint:
      "Harga di faktur atau tagihan yang masih dalam rentang ini dari harga kesepakatan tidak ditandai.",
    terms: "Ketentuan",
    termsHint:
      "Klausul utama: ruang lingkup, tingkat layanan, syarat pembayaran.",
    prices: "Harga kesepakatan",
    item: "Item",
    unit: "Satuan",
    unitPrice: "Harga satuan",
    product: "Produk",
    milestones: "Tahapan",
    milestoneTitle: "Tahapan",
    dueDate: "Jatuh tempo",
    amount: "Jumlah",
    amountHint: "Jumlah neto yang ditagih saat tahapan tercapai.",
    documents: "Faktur dan tagihan",
    revisions: "Riwayat",
    expiry: "Tenggat",
    version: "Versi",
    owner: "Penanggung jawab",
    action: "Tindakan",
    newEndDate: "Tanggal berakhir baru",
    newEndDateHint:
      "Kosong = tanggal berakhir saat ini ditambah periode perpanjangan.",
    effectiveDate: "Berakhir pada",
    effectiveDateHint: "Kosong = hari ini.",
    note: "Catatan",
    noteHint: "Alasannya. Wajib saat memutus kontrak.",
    taxRate: "Tarif PPN (%)",
    taxRateHint: "Kosong = tarif standar di negara Anda.",
    invoice: "Faktur",
    bill: "Tagihan pemasok",
    from: "Dari",
    to: "Sampai",
  },
  list: {
    title: "Kontrak",
    titleShort: "Kontrak",
    description:
      "Semua kontrak pelanggan dan pemasok beserta tanggal berakhir, batas pemberitahuan pemutusan, dan nilainya.",
    success: "Kontrak dimuat",
    new: "Kontrak baru",
    open: "Buka",
    empty: "Belum ada kontrak",
    emptyMessage:
      "Tambahkan kontrak pertama Anda agar diingatkan sebelum batas pemberitahuan pemutusan.",
    active: "Kontrak berlaku",
    actNow: "Perlu keputusan",
    noticeBy: "Beri tahu paling lambat {{date}}",
    openEnded: "Tanpa batas waktu",
    customers: "Dengan pelanggan",
    suppliers: "Dengan pemasok",
  },
  create: {
    moreDetails: "Rincian kontrak lainnya",
    draftSaved: "Kontrak disimpan sebagai draf",
    openContract: "Buka kontrak",
    noDeadline:
      "Tanpa tanggal berakhir, batas pemberitahuan pengakhiran tidak dapat ditentukan.",
    savedAmount: "Jumlah per bulan: {{amount}}.",
    savedDeadline:
      "Sampaikan pemberitahuan pengakhiran paling lambat {{date}}.",
    title: "Kontrak baru",
    titleShort: "Kontrak baru",
    description:
      "Catat dengan siapa, berapa lama berlakunya, dan apa yang disepakati. Kontrak tetap berupa draf sampai pemilik atau admin menandatanganinya.",
    success: "Draf kontrak dibuat",
    submit: "Simpan draf",
    next: "Buka kontrak untuk menandatangani dan mengaktifkannya.",
    who: "Dengan siapa dan untuk apa",
    term: "Masa berlaku dan pemutusan",
    money: "Nilai dan ketentuan",
    addPrice: "Tambah harga",
    addMilestone: "Tambah tahapan",
    remove: "Hapus",
  },
  detail: {
    title: "Kontrak",
    titleShort: "Kontrak",
    description:
      "Ketentuan, harga kesepakatan, tahapan, faktur dan tagihan terkait, serta hasil yang diberikan kontrak.",
    success: "Kontrak dimuat",
    signed: "Ditandatangani",
    renewsEvery: "Setiap {{months}} bulan",
    noRenewal: "Tidak",
    autoRenewWarning:
      "Tanpa pemberitahuan pemutusan sebelum tanggal itu, kontrak diperpanjang satu periode lagi.",
    endWarning: "Putuskan sebelum kontrak berakhir apakah akan diperpanjang.",
    noPricesHint:
      "Tambahkan harga di Ubah ketentuan agar faktur dan tagihan dicocokkan dengannya.",
    noMilestonesHint:
      "Tambahkan hasil kerja atau termin pembayaran untuk memantaunya.",
    noDocumentsHint:
      "Kaitkan faktur dan tagihan kontrak ini untuk melihat labanya.",
    overdue: "terlambat",
    linkBill: "Kaitkan tagihan",
    total: "Total",
    customer: "Pelanggan",
    supplier: "Pemasok",
    result: "Hasil",
  },
  status: {
    title: "Tanda tangani, perpanjang, atau putus",
    terminated: "“{{title}}” diputus dan berakhir pada {{date}}.",
    renewed: "“{{title}}” kini berlaku sampai {{date}}.",
    activated: "“{{title}}” sudah ditandatangani dan berlaku.",
    titleShort: "Status kontrak",
    description:
      "Tanda tangan mengaktifkan kontrak. Perpanjangan memundurkan tanggal berakhir. Pemutusan mengakhiri kontrak disertai alasan.",
    success: "Kontrak diperbarui",
    submit: "Terapkan",
  },
  terms: {
    title: "Ubah ketentuan",
    titleShort: "Ubah ketentuan",
    description:
      "Ubah tanggal, masa pemberitahuan, nilai, atau harga. Untuk kontrak yang sudah ditandatangani, versi baru dibuat dan versi lama tetap ada di riwayat.",
    success: "Ketentuan disimpan",
    submit: "Simpan ketentuan",
    pricesHint:
      "Daftar ini menggantikan semua harga kesepakatan. Hapus satu baris untuk menghapus harga itu.",
    noteHint: "Apa yang berubah dan alasannya, mis. penyesuaian harga tahunan.",
  },
  milestoneAdd: {
    title: "Tambah tahapan",
    titleShort: "Tambah tahapan",
    description: "Hasil kerja atau termin pembayaran, dengan jumlah opsional.",
    success: "Tahapan ditambahkan",
    submit: "Tambah tahapan",
  },
  milestone: {
    title: "Perbarui tahapan",
    titleShort: "Tahapan",
    description:
      "Tandai selesai, tagih, batalkan, atau buka kembali. Penagihan membuat draf faktur untuk pelanggan.",
    actionHint:
      "Buat faktur berlaku untuk kontrak pelanggan yang punya jumlah. Untuk kontrak pemasok, kaitkan saja tagihan dari pemasok.",
    success: "Tahapan diperbarui",
    submit: "Terapkan",
    invoiceNumber: "Draf faktur",
    invoiceNext: "Periksa di Faktur, lalu kirim.",
  },
  documents: {
    title: "Kaitkan faktur atau tagihan",
    titleShort: "Kaitkan dokumen",
    description:
      "Dokumen terkait dihitung ke pendapatan dan biaya kontrak serta dicocokkan dengan harganya.",
    success: "Keterkaitan diperbarui",
    submit: "Simpan",
    invoiceHint: "Faktur untuk pelanggan dalam kontrak ini.",
    billHint:
      "Tagihan pemasok. Pada kontrak pelanggan, tagihan ini dihitung sebagai biaya langsung.",
    milestoneHint: "Opsional: tahapan yang ditagih oleh dokumen ini.",
    unlink: "Hapus keterkaitan",
    linkedCount: "Dokumen terkait",
  },
  profitability: {
    title: "Profitabilitas kontrak",
    titleShort: "Profitabilitas",
    description:
      "Pendapatan, biaya, dan margin per kontrak dalam mata uang perusahaan. Pendapatan dihitung dari faktur belum lunas dan lunas dikurangi nota kredit; biaya adalah tagihan terkait ditambah jam kerja yang tercatat di proyek terkait.",
    success: "Profitabilitas dihitung",
    revenue: "Pendapatan",
    cost: "Biaya",
    billCost: "Tagihan",
    labourCost: "Jam kerja",
    margin: "Selisih pendapatan dan biaya",
    marginRate: "Margin laba (%)",
    remaining: "Nilai belum ditagih",
    emptyMessage: "Tidak ada kontrak yang cocok dengan filter.",
    incomplete: "Sebagian angka belum ada",
    incompleteDetail:
      "{{documents}} dokumen mata uang asing belum punya kurs yang dibukukan dan {{hours}} jam kerja belum punya tarif biaya. Semuanya tidak ikut dihitung.",
  },
  priceCheck: {
    title: "Cek harga kontrak",
    titleShort: "Cek harga",
    description:
      "Baris faktur dan tagihan yang harganya berbeda dari kontrak. Yang dicek: dokumen terkait dan dokumen lain dari mitra selama masa kontrak.",
    success: "Harga dicek",
    overpaid: "Pemasok menagih di atas kontrak",
    underbilled: "Pelanggan ditagih di bawah kontrak",
    differences: "Selisih harga",
    empty: "Tidak ada selisih harga",
    emptyMessage: "Semua baris yang dicek sesuai harga kesepakatan.",
    auditHint:
      "Pemeriksaan audit di Akuntansi juga mencantumkannya, jadi setiap selisih bisa ditinjau dan ditutup dengan catatan.",
    document: "Dokumen",
    date: "Tanggal",
    deviation: "Selisih",
    agreed: "Disepakati",
    billed: "Ditagih",
    ratio: "Selisih %",
    impact: "Dampak",
    notLinked: "belum terkait",
  },
  expiry: {
    title: "Tenggat kontrak",
    titleShort: "Tenggat",
    description:
      "Mengingatkan penanggung jawab sebelum batas pemberitahuan pemutusan, memperpanjang kontrak yang diperpanjang otomatis, dan menutup kontrak yang sudah habis. Berjalan setiap pagi.",
    taskDescription:
      "Harian: ingatkan sebelum batas pemberitahuan pemutusan, perpanjang atau akhiri kontrak.",
    success: "Pemeriksaan tenggat selesai",
    submit: "Jalankan sekarang",
    companyHint: "Kosong = semua perusahaan.",
    asOf: "Per tanggal",
    asOfHint: "Kosong = hari ini.",
    dryRun: "Uji coba",
    dryRunHint: "Tampilkan apa yang akan terjadi tanpa mengubah apa pun.",
    checked: "Kontrak dicek",
    reminded: "Pengingat",
    renewed: "Diperpanjang",
    expired: "Kedaluwarsa",
    notifications: "Notifikasi terkirim",
    steps: "Hasil",
    nothing: "Tidak ada yang jatuh tempo",
    nothingHint:
      "Belum ada kontrak yang mencapai tanggal pengingat, perpanjangan, atau berakhir.",
    outcome: {
      remind: "Pengingat terkirim",
      renew: "Diperpanjang",
      expire: "Kedaluwarsa",
    },
  },
  errors: {
    validation: {
      title: "Periksa isian Anda",
      description: "Ada nilai yang kosong atau tidak valid.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Server tidak dapat dijangkau. Coba lagi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk mengelola kontrak.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description: "Peran Anda di perusahaan ini tidak mengizinkannya.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Kontrak ini tidak ada atau milik perusahaan lain.",
    },
    server: {
      title: "Kesalahan server",
      description: "Ada masalah di pihak kami. Coba lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi sesuatu yang tidak terduga. Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan Anda dulu.",
    },
    conflict: {
      title: "Belum bisa sekarang",
      description:
        "Kontrak ini sudah diubah orang lain. Muat ulang lalu coba lagi.",
    },
    endBeforeStart: "Tanggal berakhir lebih awal dari tanggal mulai.",
    renewalNeedsEnd:
      "Perpanjangan otomatis memerlukan tanggal berakhir dan periode perpanjangan dalam bulan.",
    partnerNotFound: "Kontak ini tidak terdaftar di perusahaan.",
    projectNotFound: "Proyek ini tidak terdaftar di perusahaan.",
    signRole:
      "Hanya pemilik dan admin yang bisa menandatangani, memperpanjang, memutus, atau mengubah ketentuan yang sudah ditandatangani.",
    onlyDraftActivates: "Hanya draf yang bisa ditandatangani.",
    endPassed: "Tanggal berakhir sudah lewat. Ubah ketentuannya dulu.",
    onlyRunningRenews:
      "Hanya kontrak yang berlaku atau kedaluwarsa yang bisa diperpanjang.",
    openEndedRenew: "Kontrak tanpa batas waktu tidak perlu diperpanjang.",
    newEndTooEarly:
      "Tanggal berakhir baru harus setelah tanggal berakhir saat ini dan tidak boleh di masa lalu.",
    alreadyEnded: "Kontrak ini sudah berakhir.",
    reasonRequired: "Tuliskan alasan kontrak berakhir.",
    vendorMilestoneBill:
      "Tahapan pemasok ditagih oleh pemasok. Kaitkan tagihan mereka saja.",
    invoiceNeedsActive: "Tanda tangani kontrak sebelum menagih tahapan.",
    milestoneNeedsAmount: "Isi jumlah tahapan sebelum menagihnya.",
    currencyNotInvoiceable: "Faktur tidak bisa dibuat dalam mata uang ini.",
    milestoneNotOpen: "Tahapan ini sudah ditagih atau dibatalkan.",
    milestoneInvoiced:
      "Tahapan ini sudah ditagih. Hapus dulu keterkaitannya dengan faktur.",
    pickOneDocument: "Pilih faktur atau tagihan, salah satu saja.",
    invoiceOnVendorContract:
      "Faktur hanya untuk kontrak pelanggan. Di sini, kaitkan tagihan pemasok.",
    documentNotFound: "Dokumen ini tidak terdaftar di perusahaan.",
    otherPartner: "Dokumen ini milik pelanggan atau pemasok lain.",
    linkedElsewhere: "Dokumen ini sudah terkait dengan kontrak lain.",
  },
};
