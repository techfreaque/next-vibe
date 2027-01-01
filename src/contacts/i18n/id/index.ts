import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Kontak",
  tags: {
    contacts: "kontak",
    partner: "mitra",
    customer: "pelanggan",
    vendor: "pemasok",
  },
  enums: {
    partnerSalutation: {
      ms: "Ibu",
      mr: "Bapak",
      none: "Tanpa sapaan",
    },
    partnerKind: {
      company: "Perusahaan",
      person: "Perorangan",
    },
    partnerAddressType: {
      contact: "Kontak",
      invoice: "Alamat penagihan",
      delivery: "Alamat pengiriman",
      other: "Alamat lain",
    },
    partnerRoleFilter: {
      all: "Semua kontak",
      customer: "Pelanggan",
      vendor: "Pemasok",
      user: "Kontak lainnya",
    },
    partnerSubscription: {
      active: "Berlangganan",
      canceled: "Dibatalkan",
      none: "Tanpa langganan",
    },
    partnerStatusFilter: {
      active: "Aktif",
      archived: "Diarsipkan",
      all: "Semua",
    },
  },
  fields: {
    invoiceName: {
      label: "Penerima",
      description:
        "Tercetak di faktur di bawah nama kontak, misalnya departemen atau orang.",
      placeholder: "PT Wijaya, bagian keuangan",
    },
    lastName: {
      label: "Nama belakang",
      description: "Nama belakang orang ini.",
      placeholder: "Wijaya",
    },
    firstName: {
      label: "Nama depan",
      description: "Nama depan orang ini.",
      placeholder: "Ana",
    },
    salutation: {
      label: "Sapaan",
      description: "Begini surat dan email menyapa orang ini.",
    },
    invoiceAddress: {
      description: "Jalan alamat faktur",
    },
    invoiceEmail: {
      description: "Faktur dikirim ke alamat ini. Kosong berarti email kontak.",
      label: "Email untuk faktur",
    },
    ids: { label: "Kontak" },
    customFilters: { label: "Filter kolom khusus" },
    companyId: {
      label: "Perusahaan",
      description: "Perusahaan pemilik buku alamat tempat kontak ini disimpan.",
    },
    openSection: {
      label: "Dibuka pada",
      description: "Bagian formulir yang dibuka lebih dulu.",
    },
    partnerId: {
      label: "Kontak",
      description: "Kontak yang akan dibuka.",
    },
    parentId: {
      label: "Bagian dari",
      description:
        "Isi untuk orang di sebuah perusahaan atau alamat tambahan milik kontak.",
      placeholder: "Tanpa perusahaan, berdiri sendiri",
    },
    kind: {
      label: "Jenis",
      description: "Perusahaan atau perorangan.",
    },
    addressType: {
      label: "Jenis alamat",
      description:
        "Untuk orang dan alamat di bawah perusahaan: siapa mereka, atau ke mana faktur dan barang dikirim.",
    },
    name: {
      required: "Masukkan nama kontak.",
      label: "Nama",
      description: "Nama resmi perusahaan atau nama lengkap orang.",
      placeholder: "PT Sumber Makmur Sejahtera",
    },
    code: {
      label: "Kode",
      description:
        "Nomor pelanggan atau pemasok Anda. Tidak boleh sama dalam satu perusahaan.",
      placeholder: "C-1001",
    },
    jobTitle: {
      label: "Jabatan",
      description: "Peran orang tersebut, misalnya Kepala Pembelian.",
      placeholder: "Kepala Pembelian",
    },
    email: {
      label: "Email",
      description: "Alamat tujuan faktur dan penawaran harga.",
      placeholder: "keuangan@example.com",
    },
    phone: {
      label: "Telepon",
      description: "Nomor telepon utama.",
      placeholder: "+62 21 5551234",
    },
    website: {
      label: "Situs web",
      description: "Situs web perusahaan.",
      placeholder: "https://example.com",
    },
    vatNumber: {
      label: "Nomor PPN (VAT ID)",
      description:
        "Masukkan nomor PPN Uni Eropa seperti yang tertera pada dokumen kontak.",
      placeholder: "DE123456789",
    },
    taxId: {
      label: "NPWP",
      description: "Nomor pajak nasional, jika berbeda dari VAT ID.",
      placeholder: "0123456789012345",
    },
    registrationNumber: {
      label: "Nomor registrasi perusahaan",
      description: "Nomor Induk Berusaha (NIB) atau nomor daftar perusahaan.",
      placeholder: "9120001234567",
    },
    eInvoiceReference: {
      label: "Referensi pada faktur elektronik",
      description:
        "Yang ingin dilihat pelanggan ini pada faktur elektronik. Instansi publik Jerman memberi Leitweg-ID, perusahaan sering memberi nomor pesanan.",
      placeholder: "04011000-12345-03",
    },
    addressLine1: {
      label: "Jalan",
      description: "Nama jalan dan nomor.",
      placeholder: "Jl. Sudirman No. 12",
    },
    addressLine2: {
      label: "Alamat baris 2",
      description: "Gedung, lantai, atau u.p.",
      placeholder: "Lantai 3",
    },
    city: {
      label: "Kota",
      description: "Kota atau kabupaten.",
      placeholder: "Jakarta Selatan",
    },
    region: {
      label: "Provinsi",
      description: "Provinsi, negara bagian, atau wilayah.",
      placeholder: "DKI Jakarta",
    },
    postalCode: {
      label: "Kode pos",
      description: "Kode pos.",
      placeholder: "12190",
    },
    country: {
      label: "Negara",
      description: "Pilih negara tempat alamat itu berada.",
      placeholder: "Pilih negara",
    },
    language: {
      label: "Bahasa dokumen",
      description: "Bahasa penawaran harga dan faktur untuk kontak ini.",
      placeholder: "Pilih bahasa",
    },
    isCustomer: {
      label: "Pelanggan",
      description: "Anda menjual ke kontak ini.",
    },
    isVendor: {
      label: "Pemasok",
      description: "Anda membeli dari kontak ini.",
    },
    defaultCurrency: {
      label: "Mata uang",
      description: "Mata uang bawaan untuk dokumen dengan kontak ini.",
      placeholder: "IDR",
    },
    customerPaymentTermsDays: {
      label: "Jangka waktu pembayaran pelanggan (hari)",
      description:
        "Jumlah hari hingga faktur ke pelanggan ini jatuh tempo. Dipakai untuk tanggal jatuh tempo jika Anda mengosongkannya.",
      placeholder: "14",
    },
    vendorPaymentTermsDays: {
      label: "Jangka waktu pembayaran pemasok (hari)",
      description: "Jumlah hari Anda untuk melunasi tagihan pemasok ini.",
      placeholder: "30",
    },
    pricelistId: {
      label: "Daftar harga",
      description:
        "Harga pelanggan untuk baris penawaran, pesanan, dan faktur baru. Kosong = daftar harga default perusahaan.",
      placeholder: "Default perusahaan",
    },
    customerPaymentTermsId: {
      label: "Syarat pembayaran pelanggan",
      description:
        "Cicilan dan diskon bayar cepat pada faktur pelanggan ini. Menggantikan jangka waktu dalam hari.",
      placeholder: "Jangka waktu hari",
    },
    vendorPaymentTermsId: {
      label: "Syarat pembayaran pemasok",
      description:
        "Menentukan jatuh tempo tagihan baru dari pemasok ini. Menggantikan jangka waktu dalam hari.",
      placeholder: "Jangka waktu hari",
    },
    iban: {
      label: "IBAN",
      description:
        "Rekening bank untuk pembayaran dan pengembalian dana. Diperiksa saat disimpan.",
      placeholder: "DE89 3704 0044 0532 0130 00",
    },
    bic: {
      label: "BIC",
      description: "Kode SWIFT/BIC bank.",
      placeholder: "BMRIIDJA",
    },
    tags: {
      label: "Tag",
      description: "Label bebas untuk mengelompokkan kontak, misalnya grosir.",
      placeholder: "grosir",
    },
    notes: {
      label: "Catatan internal",
      description: "Hanya terlihat oleh tim Anda.",
      placeholder: "Pengiriman hanya sebelum jam 12 siang.",
    },
    isActive: {
      label: "Aktif",
      description:
        "Kontak yang diarsipkan tetap menyimpan riwayatnya, tapi tidak muncul lagi di daftar pilihan.",
    },
    restore: {
      label: "Pulihkan",
      description:
        "Aktifkan kembali kontak yang diarsipkan, bukan mengarsipkannya.",
    },
    search: {
      label: "Cari",
      description: "Nama, kode, email, atau VAT ID.",
      placeholder: "Cari",
    },
    subscription: {
      label: "Langganan",
      description: "Langganan akun pengguna saat ini.",
    },
    role: {
      label: "Pelanggan atau pemasok",
      description: "Tampilkan pelanggan, pemasok, atau keduanya.",
    },
    status: {
      label: "Status",
      description: "Kontak aktif, diarsipkan, atau semua.",
    },
    topLevelOnly: {
      label: "Hanya perusahaan dan perorangan",
      description:
        "Sembunyikan alamat dan orang yang berada di bawah perusahaan.",
    },
    page: {
      label: "Halaman",
      description: "Nomor halaman.",
    },
    pageSize: {
      label: "Per halaman",
      description: "Jumlah kontak per halaman.",
    },
  },
  response: {
    custom: "Kolom khusus",
    customFields: "Definisi kolom khusus",
    results: "Hasil per kontak",
    updated: "Diubah",
    failed: "Tidak diubah",
    subscription: "Langganan",
    source: "Catatan",
    partnerId: "Catatan kontak",
    userId: "Akun pengguna",
    id: "ID kontak",
    displayName: "Kontak",
    parentName: "Perusahaan",
    partner: "Kontak",
    children: "Orang dan alamat",
    total: "Kontak",
    dealCount: "Peluang",
    quoteCount: "Penawaran",
    invoiceCount: "Faktur",
    billCount: "Tagihan pemasok",
    vendorId: "Data pemasok",
    createdAt: "Dibuat",
    updatedAt: "Diperbarui",
    canEdit: "Bisa diubah",
    selectedCompanyId: "Perusahaan",
    currentPage: "Halaman",
    pageSizeApplied: "Per halaman",
    pageCount: "Jumlah halaman",
    roleCounts: "Kontak per peran",
  },
  errors: {
    bulkNotContact: "Akun platform tanpa data kontak: ubah di Pengguna.",
    bulkNoChange: "Pilih satu kolom untuk diubah.",
    validation: {
      title: "Periksa data kontak",
      description: "Ada kolom yang kosong atau formatnya salah.",
    },
    network: {
      title: "Koneksi terputus",
      description: "Permintaan tidak sampai ke server. Coba lagi.",
    },
    unauthorized: {
      title: "Silakan masuk",
      description: "Masuk ke akun Anda untuk mengelola kontak.",
    },
    forbidden: {
      title: "Tidak punya akses ke perusahaan ini",
      description:
        "Anda bukan anggota perusahaan ini, atau peran Anda hanya bisa melihat.",
    },
    notFound: {
      title: "Kontak tidak ditemukan",
      description: "Kontak ini tidak ada atau milik perusahaan lain.",
    },
    server: {
      title: "Kontak gagal disimpan",
      description: "Terjadi kesalahan di server. Coba lagi sebentar lagi.",
    },
    unknown: {
      title: "Terjadi kesalahan",
      description: "Permintaan gagal karena alasan yang tidak diketahui.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau batalkan perubahan Anda dulu.",
    },
    conflict: {
      title: "Kode sudah dipakai",
      description: "Kode ini sudah dipakai kontak lain di perusahaan ini.",
    },
    invalidVat: "Format VAT ID {{value}} tidak sesuai dengan negaranya.",
    invalidLeitweg:
      "Leitweg-ID {{value}} salah ketik: angka pemeriksanya tidak cocok. Salin lagi dari pesanan pelanggan.",
    invalidIban:
      "IBAN {{value}} tidak lolos pemeriksaan checksum. Periksa salah ketik.",
    invalidEmail: "{{value}} bukan alamat email yang valid.",
    invalidParent:
      "Pilih kontak dari perusahaan yang sama yang tidak berada di bawah kontak lain.",
    personParent:
      "Kontak perorangan bisa punya alamat tambahan, tetapi tidak punya narahubung. Pilih alamat penagihan, alamat pengiriman, atau alamat lain.",
    duplicateCode: "Kode {{code}} sudah dipakai kontak lain di perusahaan ini.",
    partnerCompany:
      "Kontak ini milik perusahaan lain, bukan perusahaan pada dokumen.",
    partnerNotCustomer: "Kontak ini tidak ditandai sebagai pelanggan.",
    invalidTermsReference:
      "Daftar harga atau syarat pembayaran ini tidak ada di perusahaan ini.",
  },
  create: {
    title: "Kontak baru",
    titleShort: "Kontak baru",
    description:
      "Tambahkan pelanggan, pemasok, orang, atau alamat ke buku alamat perusahaan Anda.",
    success: {
      title: "Kontak disimpan",
      description:
        "Sekarang Anda bisa memilihnya di penawaran, faktur, dan pesanan.",
    },
  },
  list: {
    customers: "Pelanggan",
    findCustomer: "Cari pelanggan berdasarkan nama, email, atau nomor telepon.",
    title: "Kontak",
    titleShort: "Kontak",
    description:
      "Semua pelanggan dan pemasok perusahaan Anda dalam satu buku alamat. Cari berdasarkan nama, kode, email, atau VAT ID.",
    success: {
      title: "Kontak dimuat",
      description: "Buku alamat sudah terbaru.",
    },
  },
  get: {
    title: "Kontak",
    titleShort: "Kontak",
    description: "Satu kontak lengkap dengan orang, alamat, dan dokumennya.",
    success: {
      title: "Kontak dimuat",
      description: "Menampilkan data yang tersimpan.",
    },
  },
  update: {
    title: "Ubah kontak",
    titleShort: "Ubah kontak",
    description:
      "Ubah nama, alamat, nomor pajak, data rekening, dan jangka waktu pembayaran.",
    success: {
      title: "Kontak diperbarui",
      description:
        "Dokumen baru memakai data terbaru. Dokumen yang sudah terbit tetap memakai data lamanya.",
    },
  },
  bulkUpdate: {
    title: "Ubah kontak terpilih",
    titleShort: "Ubah kontak",
    description:
      "Atur satu kolom di banyak kontak sekaligus: pelanggan atau pemasok, mata uang, termin pembayaran, daftar harga, negara atau bahasa.",
    success: {
      title: "Kontak diperbarui",
      description: "Setiap kontak terpilih menunjukkan apakah ia berubah.",
    },
  },
  archive: {
    title: "Arsipkan kontak",
    titleShort: "Arsipkan",
    description:
      "Sembunyikan kontak dari daftar pilihan. Penawaran, faktur, dan tagihannya tidak berubah.",
    success: {
      title: "Kontak diarsipkan",
      description:
        "Kontak tidak muncul lagi di daftar pilihan. Anda bisa memulihkannya kapan saja.",
    },
    restored: {
      title: "Kontak dipulihkan",
      description: "Kontak muncul lagi di daftar pilihan.",
    },
  },
  widget: {
    noPayable: "Tidak ada tagihan terbuka",
    historyCreated: "Kontak dibuat",
    historyChanged: "Kontak terakhir diubah",
    payable: "Anda berutang",
    newForContact: "Orang atau alamat baru",
    addDeliveryAddress: "Tambah alamat pengiriman",
    changeInvoiceAddress: "Ubah alamat faktur",
    invoiceAddressHint:
      "Dicetak di faktur sebagai ganti alamat utama. Kosongkan jika memakai alamat utama.",
    invoiceAddress: "Alamat faktur berbeda",
    pickSupplier: "Pilih atau tambah pemasok",
    pickChange: "Ubah",
    pickNone: "Tanpa pelanggan",
    pickNewCustomer: "Tambah pelanggan baru",
    pickNewSupplier: "Tambah pemasok baru",
    pickNewNamed: "Tambahkan “{{name}}” sebagai kontak baru",
    pickSearch: "Nama, email, atau NPWP",
    pickCustomer: "Pilih atau tambah pelanggan",
    openBalance: "Jumlah yang masih harus dibayar pelanggan",
    noOpenBalance: "Tidak ada tagihan yang belum dibayar",
    toBill: "Jumlah yang masih perlu ditagihkan",
    noToBill: "Tidak ada yang perlu ditagihkan",
    unpaidInvoices: "Berutang ke Anda",
    notYetInvoiced: "Belum ditagihkan",
    openOrder: "Buka pesanan",
    noOrders: "Belum ada pesanan",
    noInvoices: "Belum ada tagihan",
    orders: "Pesanan",
    relationship: "Ringkasan",
    supplierRelationship: "Tagihan dari pemasok ini ada di bagian Dokumen.",
    noRelationship: "Belum ada penjualan ke kontak ini",
    reviewInvoice: "Tinjau faktur terlambat",
    documentMail: "Email terkirim",
    noDocumentMail: "Belum ada yang dikirim",
    writeMail: "Tulis email",
    mailSent: "Terkirim",
    mailFailed: "Pengiriman gagal",
    tickets: "Tiket dukungan",
    back: "Kembali",
    cancel: "Batal",
    save: "Simpan kontak",
    nextFirstSale:
      "Kontak sudah tersimpan. Sekarang kamu bisa membuat penawarannya.",
    nextFirstQuote: "Kontak ini belum punya penawaran atau faktur.",
    nextDeal: 'Peluang "{{title}}" sedang berjalan.',
    openDeal: "Buka peluang",
    newInvoice: "Faktur baru",
    newQuote: "Penawaran baru",
    newOrder: "Pesanan baru",
    newBill: "Tagihan pemasok baru",
    import: "Impor",
    newContact: "Kontak baru",
    addPerson: "Tambah orang atau alamat",
    addAddress: "Tambah alamat penagihan",
    edit: "Ubah",
    archive: "Arsipkan",
    restore: "Pulihkan",
    openContact: "Buka kontak",
    allContacts: "Semua kontak",
    loading: "Memuat kontak",
    loadingOne: "Memuat kontak",
    loadFailed: "Kontak gagal dimuat",
    retry: "Coba lagi",
    empty: "Belum ada kontak",
    emptyHint:
      "Tambahkan pelanggan atau pemasok pertama Anda. Penawaran dan faktur mengambil datanya dari sini.",
    noMatch: "Tidak ada kontak yang cocok dengan filter ini",
    clearFilters: "Hapus filter",
    select: "Buka",
    sectionIdentity: "Identitas",
    sectionContact: "Narahubung",
    mainAddress: "Alamat utama",
    mainAddressHint:
      "Faktur pelanggan memakai alamat ini kecuali kamu menambahkan alamat penagihan terpisah.",
    sectionAddress: "Alamat",
    sectionTax: "Pajak dan registrasi",
    sectionTerms: "Pembayaran dan bank",
    sectionMore: "Detail lainnya",
    sectionNotes: "Catatan",
    customerBadge: "Pelanggan",
    vendorBadge: "Pemasok",
    userBadge: "Pengguna",
    archivedBadge: "Diarsipkan",
    activeBadge: "Aktif",
    colName: "Nama",
    colReach: "Email dan telepon",
    colPlace: "Kota",
    colRole: "Peran",
    address: "Alamat",
    terms: "Jangka waktu pembayaran",
    netDays: "{{days}} hari",
    dueOnReceipt: "Bayar saat diterima",
    noChildren: "Belum ada orang atau alamat tambahan.",
    childrenTitle: "Orang dan alamat",
    documentsTitle: "Dokumen",
    quotes: "Penawaran",
    invoices: "Faktur",
    bills: "Tagihan pemasok",
    supplierSettings: "Pengaturan pembelian",
    archiveTitle: "Arsipkan {{name}}?",
    archiveMessage:
      "Kontak hilang dari daftar pilihan. Penawaran, faktur, dan tagihan yang sudah ada tetap memakainya.",
    archiveFailed: "Kontak gagal diarsipkan",
    alreadyArchived: "Kontak ini sudah diarsipkan",
    restoreHint: "Pulihkan agar bisa dipakai lagi di dokumen baru.",
    count: "{{shown}} dari {{total}}",
    pageOf: "Halaman {{page}} dari {{pages}}",
    previous: "Sebelumnya",
    next: "Berikutnya",
    vatLabel: "PPN",
    allOrders: "Semua pesanan",
    allInvoices: "Semua faktur",
    allBills: "Semua tagihan pemasok",
    noBills: "Belum ada tagihan dari pemasok ini",
  },
};
