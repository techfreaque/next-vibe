import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "pembelian",
    vendorPrice: "harga pemasok",
  },
  fields: {
    companyId: {
      label: "Perusahaan",
      description: "Perusahaan yang harga pemasoknya Anda kelola.",
      placeholder: "Pilih perusahaan",
    },
    vendorId: {
      label: "Pemasok",
      description: "Pemasok yang menjual produk ini.",
      placeholder: "Pilih pemasok",
    },
    productId: {
      label: "Produk",
      description: "Produk yang Anda beli dari pemasok ini.",
      placeholder: "Pilih produk",
    },
    vendorProductCode: {
      label: "Kode produk pemasok",
      description: "Nomor artikel milik pemasok. Dicetak di pesanan.",
      placeholder: "mis. ACM-4711",
    },
    vendorProductName: {
      label: "Nama produk pemasok",
      description: "Nama yang dipakai pemasok untuk produk ini.",
      placeholder: "mis. Kursi kantor, hitam",
    },
    currency: {
      label: "Mata uang",
      description: "Mata uang harga. Default: mata uang pemasok.",
      placeholder: "EUR",
    },
    price: {
      label: "Harga satuan",
      description: "Harga bersih per unit mulai dari jumlah ini.",
      placeholder: "0.00",
    },
    minQuantity: {
      label: "Jumlah minimum",
      description:
        "Harga berlaku mulai jumlah ini. Pengisian ulang stok tidak pernah memesan kurang dari ini.",
      placeholder: "1",
    },
    leadTimeDays: {
      label: "Lead time (hari)",
      description: "Jumlah hari dari pemesanan sampai barang tiba.",
      placeholder: "0",
    },
    isPreferred: {
      label: "Pemasok utama",
      description:
        "Pengisian ulang stok memesan dari pemasok ini lebih dulu. Satu produk hanya boleh punya satu pemasok utama.",
    },
    validFrom: {
      label: "Berlaku mulai",
      description: "Hari pertama harga berlaku. Kosong berarti sudah berlaku.",
    },
    validTo: {
      label: "Berlaku sampai",
      description: "Hari terakhir harga berlaku. Kosong berarti tanpa batas.",
    },
    search: {
      label: "Cari",
      description: "Pemasok, produk, atau kode produk pemasok.",
      placeholder: "Cari harga",
    },
    includeArchived: {
      label: "Tampilkan arsip",
      description: "Ikut tampilkan harga yang diarsipkan.",
    },
    priceId: {
      label: "Harga pemasok",
      description: "Harga pemasok yang ingin diubah.",
    },
  },
  response: {
    id: "ID",
    vendorName: "Pemasok",
    productName: "Produk",
    isActive: "Aktif",
    canWrite: "Bisa diedit",
    total: "Harga",
  },
  list: {
    title: "Harga pemasok",
    titleShort: "Harga pemasok",
    description:
      "Berapa harga tiap pemasok per produk, mulai jumlah berapa, dan berapa lama pengirimannya.",
    success: {
      title: "Harga pemasok dimuat",
      description: "Harga pemasok sudah terbaru.",
    },
    widget: {
      import: "Impor DATANORM",
      add: "Tambah harga pemasok",
      edit: "Ubah",
      archive: "Arsipkan",
      empty:
        "Belum ada harga pemasok. Tambahkan satu agar pesanan pembelian dan pengisian ulang stok tahu berapa yang harus dibayar.",
      preferred: "Utama",
      archived: "Diarsipkan",
      expired: "Kedaluwarsa",
      fromQuantity: "mulai {{quantity}}",
      leadTime: "{{days}} hari",
      validRange: "{{from}} s.d. {{to}}",
      validFromOnly: "mulai {{from}}",
      validToOnly: "sampai {{to}}",
      always: "Tanpa batas",
      noCompany: "Anda belum tergabung di perusahaan mana pun.",
      panelTitle: "Harga pemasok",
    },
  },
  create: {
    title: "Tambah harga pemasok",
    titleShort: "Harga pemasok baru",
    description:
      "Catat harga yang ditagih pemasok untuk sebuah produk. Baris pesanan pembelian dan pengisian ulang stok memakainya.",
    success: {
      title: "Harga pemasok disimpan",
      description: "Baris pesanan baru untuk produk ini memakai harga ini.",
    },
  },
  update: {
    title: "Edit harga pemasok",
    titleShort: "Edit harga",
    description: "Ubah harga, jumlah, lead time, atau masa berlaku.",
    success: {
      title: "Harga pemasok diperbarui",
      description: "Perubahan berlaku untuk baris pesanan pembelian baru.",
    },
  },
  archive: {
    title: "Arsipkan harga pemasok",
    titleShort: "Arsipkan",
    description: "Berhenti memakai harga ini untuk pesanan baru.",
    consequence:
      "Pesanan pembelian yang sudah ada tetap memakai harganya. Baris baru dan pengisian ulang stok mengabaikan harga ini.",
    success: {
      title: "Harga pemasok diarsipkan",
      description: "Pesanan baru tidak lagi memakai harga ini.",
    },
  },
  widget: {
    back: "Kembali",
    cancel: "Batal",
    create: "Simpan harga",
    save: "Simpan perubahan",
    more: "Kode pemasok, jumlah minimum, dan tanggal",
  },
  datanorm: {
    title: "Impor katalog DATANORM",
    titleShort: "DATANORM",
    description:
      "Masukkan artikel, harga, dan kelompok barang dari pemasok grosir Anda. Anda melihat perubahannya sebelum disimpan.",
    enter: "Impor",
    entered: "Diimpor",
    version: "Versi DATANORM",
    articles: "Artikel",
    changeNew: "Baru",
    changePrice: "Harga baru",
    changeSame: "Tidak berubah",
    changeArchived: "Diarsipkan",
    changeNumber: "Nomor baru",
    charset: "Set karakter",
    charsets: {
      utf8: "UTF-8",
      windows1252: "Windows (ANSI)",
      dos: "DOS (850/437)",
    },
    noteCharset:
      "Dibaca sebagai {{charset}}. Periksa huruf khusus pada daftar di bawah.",
    tiers: "Harga bertingkat",
    categories: "Kelompok barang",
    unknown: "Artikel tak dikenal",
    withoutPrice: "Tanpa harga",
    withoutListPrice: "Tanpa harga daftar",
    withoutDiscount: "Tanpa diskon",
    missingGroups: "Grup diskon tanpa diskon",
    unreadable: "Baris tak terbaca",
    choose: "Pilih berkas",
    other: "Pilih berkas lain",
    done: "Katalog sudah diimpor.",
    show: "Lihat harga pemasok",
    summary: "Hasil",
    check: "Yang akan berubah",
    nothing: "Tidak ada yang berubah.",
    noteDiscount:
      "Ada harga daftar tanpa diskon, artikel baru disimpan dengan harga daftar: {{count}} (grup: {{groups}}). Tambahkan berkas .RAB untuk mendapat harga Anda.",
    noteListPrice:
      "Artikel baru tanpa harga daftar, harga jualnya 0 sampai Anda mengisinya: {{count}}.",
    notePrice: "Artikel baru tanpa harga, dilewati: {{count}}.",
    noteUnknown:
      "Baris harga untuk artikel yang belum dikirim pemasok ini: {{count}}. Impor DATANORM.001 dulu.",
    noteUnreadable: "Baris tak terbaca, dilewati: {{count}} ({{lines}})",
    noteKept: "Nama dan harga jual produk yang sudah ada tidak berubah.",
    unit: "Satuan",
    listPrice: "Harga daftar",
    yourPrice: "Harga Anda",
    change: "Perubahan",
    more: "Ditampilkan {{count}} artikel pertama.",
    import: "Impor sekarang",
    entering: "Mengimpor…",
    files: {
      label: "Berkas DATANORM",
      description:
        "Berkas dari grosir: DATANORM.001 dan, jika ada, .RAB, .WRG, serta DATPREIS. Pilih semuanya sekaligus.",
    },
    success: {
      title: "Berkas terbaca",
      description: "Hasilnya menunjukkan apa yang berubah.",
    },
    errors: {
      tooLarge:
        "Berkas terlalu besar atau terlalu banyak. Impor lebih sedikit sekaligus.",
      notDatanorm: "Ini bukan berkas DATANORM 4 atau 5.",
      noArticles: "Berkas tidak berisi artikel atau harga.",
      partial:
        "Impor berhenti di tengah jalan. Impor lagi file yang sama: tidak ada yang ditambahkan dua kali.",
      tooMany: "Lebih dari {{max}} artikel. Impor katalog secara bertahap.",
    },
  },
  errors: {
    validation: {
      title: "Periksa harga",
      description: "Ada kolom yang kosong atau tidak valid.",
    },
    network: {
      title: "Masalah koneksi",
      description: "Server tidak dapat dihubungi. Coba lagi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk mengelola harga pemasok.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description: "Anda perlu akses tulis ke pembelian perusahaan ini.",
    },
    notFound: {
      title: "Harga pemasok tidak ditemukan",
      description: "Harga pemasok ini tidak ada atau milik perusahaan lain.",
    },
    server: {
      title: "Kesalahan server",
      description: "Harga pemasok gagal disimpan. Coba lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan. Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan Anda dulu.",
    },
    conflict: {
      title: "Konflik",
      description:
        "Harga pemasok sudah berubah sementara itu. Muat ulang lalu coba lagi.",
    },
    vendorNotFound:
      "Pemasok ini tidak ada, tidak aktif, atau milik perusahaan lain.",
    productNotFound: "Produk ini tidak ada atau milik perusahaan lain.",
    invalidValidity:
      "Tanggal akhir harus sama dengan atau setelah tanggal mulai.",
    noCompany: "Anda belum tergabung di perusahaan mana pun.",
  },
};
