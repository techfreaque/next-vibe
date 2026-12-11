import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    method: {
      value: "Berdasarkan nilai",
      quantity: "Berdasarkan jumlah",
      weight: "Berdasarkan berat",
    },
  },
  tags: {
    inventory: "persediaan",
    landedCost: "biaya perolehan",
  },
  list: {
    title: "Biaya perolehan tambahan",
    titleShort: "Biaya perolehan",
    description:
      "Ongkos kirim, bea masuk, dan biaya pembelian lain yang ditambahkan ke barang yang sudah diterima. Unit yang masih ada di gudang mendapat harga pokok per unit lebih tinggi, unit yang sudah terjual masuk ke harga pokok penjualan.",
    success: "Biaya perolehan dimuat",
    show: "Lihat",
    add: "Tambah ongkos kirim atau bea",
    addCost: "Tambah biaya",
    empty: "Belum ada biaya perolehan",
    emptyMessage:
      "Bebankan tagihan ongkos kirim atau bea cukai ke sebuah pengiriman untuk tahu harga pokok persediaan yang sebenarnya.",
    booked: "Sudah dijurnal",
    notBooked: "Belum dijurnal",
  },
  allocate: {
    title: "Tambahkan ongkos kirim atau bea ke persediaan",
    titleShort: "Tambah biaya perolehan",
    description:
      "Membagi biaya pengiriman, bea cukai, atau penanganan ke lot-lot dalam satu pengiriman. Jalankan pratinjau dulu, lalu matikan pratinjau untuk menjurnal.",
    success: "Biaya perolehan disimpan",
    submit: "Hitung",
    done: "{{reference}} ditambahkan ke persediaan",
    previewTitle: "Pratinjau: belum ada yang dijurnal",
    summary:
      "{{inventory}} ke persediaan yang masih ada, {{cogs}} ke harga pokok penjualan, diambil dari {{account}}.",
    sourceSection: "Biaya",
    lotsSection: "Pengiriman",
    bookingSection: "Penjurnalan",
    defaultReference: "Biaya perolehan",
    journalDescription: "Biaya perolehan {{reference}}",
    cogsDescription:
      "Biaya perolehan {{reference}} atas barang yang sudah terjual",
    skip: {
      noPeriods:
        "Tidak dijurnal: perusahaan ini tidak memakai periode akuntansi. Harga pokok per unit sudah dinaikkan.",
    },
    errors: {
      billNotFound: "Tagihan ini tidak ada di perusahaan.",
      billNotBooked:
        "Hanya tagihan yang sudah diterima, disetujui, atau dibayar yang bisa ditambahkan ke persediaan. Terima tagihannya dulu.",
      billFullyAllocated:
        "Nilai neto tagihan ini sudah seluruhnya ditambahkan ke persediaan.",
      amountRequired:
        "Isi jumlahnya atau pilih tagihan ongkos kirim atau bea cukai.",
      overBill: "Jumlahnya melebihi sisa tagihan: {{remaining}} {{currency}}.",
      badLots:
        "Lot tidak bisa dibaca. Satu lot per baris, boleh dengan berat: LOT-001 = 120.",
      noLots: "Lot tidak ditemukan. Isi nomor penerimaan atau nomor lot.",
      lotNotFound: "Lot {{lot}} tidak ada di perusahaan ini.",
      lotAmbiguous: "Nomor lot {{lot}} muncul lebih dari sekali. Pakai ID lot.",
      weightMissing: "Berat untuk lot {{lot}} belum diisi.",
      noLotValue:
        "Lot {{lot}} tidak punya harga pokok dalam mata uang perusahaan. Bagi berdasarkan jumlah atau berat.",
      zeroBasis: "Semua lot bernilai, berjumlah, atau berbobot nol.",
      badAccount: "Akun ini tidak bisa menerima jurnal di perusahaan ini.",
      accountRequired:
        "Pilih akun tempat ongkos kirim atau bea dicatat. Tagihan ini tidak punya baris biaya yang sudah dijurnal untuk diambil.",
      periodClosed:
        "Periode akuntansi untuk tanggal ini sudah ditutup. Pilih tanggal di periode yang masih terbuka.",
      noPeriod:
        "Tidak ada periode akuntansi untuk tanggal ini. Buka satu dulu.",
      missingAccounts:
        "Buat dulu akun persediaan dan akun harga pokok penjualan di bagan akun.",
      postingFailed: "Jurnal tidak bisa diposting.",
    },
  },
  fields: {
    companyId: "Perusahaan",
    currency: "Mata uang",
    allocations: "Biaya yang ditambahkan",
    lots: "Lot",
    billId: "Tagihan ongkos kirim atau bea cukai",
    billIdHint:
      "Tagihan asal biaya. Kalau jumlah tidak diisi, nilai netonya yang dipakai.",
    amount: "Jumlah",
    amountHint: "Nilai neto dalam mata uang perusahaan, tanpa PPN.",
    method: "Bagi berdasarkan",
    methodHint:
      "Nilai: menurut nilai beli tiap lot. Jumlah: per unit. Berat: menurut berat yang Anda isi.",
    receipt: "Nomor penerimaan",
    receiptHint:
      "Semua lot yang diterima dengan nomor ini ikut mendapat bagian.",
    lotsInput: "Lot",
    lotsInputHint:
      "Nomor atau ID lot, satu per baris. Untuk pembagian berdasarkan berat, tambahkan beratnya: LOT-001 = 120",
    lotsPlaceholder: "LOT-2026-001 = 120\nLOT-2026-002 = 80",
    counterAccountId: "Biaya dicatat di",
    counterAccountIdHint:
      "Akun tempat ongkos kirim atau bea berada sekarang. Kosong berarti akun biaya dari tagihan.",
    reference: "Referensi",
    referenceHint: "Tampil di jurnal. Kosong berarti nomor tagihan.",
    date: "Tanggal jurnal",
    dateHint: "YYYY-MM-DD. Kosong berarti hari ini.",
    datePlaceholder: "2026-12-31",
    note: "Catatan",
    preview: "Pratinjau saja",
    previewHint:
      "Menampilkan pembagian tanpa menjurnal. Matikan untuk menjurnal.",
    inventoryAmount: "Ke persediaan",
    cogsAmount: "Ke harga pokok penjualan",
    journalEntry: "Jurnal",
    skipReason: "Tidak dijurnal karena",
    supplier: "Pemasok",
    lotCount: "Lot",
    lotNumber: "Lot",
    product: "Produk",
    warehouse: "Gudang",
    receivedAt: "Diterima",
    onHand: "Tersedia / diterima",
    unitCost: "Harga pokok per unit",
    landedSoFar: "Sudah ditambahkan",
    basis: "Dasar",
    unitCostChange: "Harga pokok per unit sebelum → sesudah",
  },
  errors: {
    validation: {
      title: "Periksa isian Anda",
      description: "Ada kolom yang kosong atau tidak valid.",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Server tidak bisa dihubungi. Coba lagi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk melanjutkan.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description:
        "Untuk menjurnal biaya perolehan, Anda perlu hak akuntan, admin, atau pemilik di perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Perusahaan atau lot ini tidak ada.",
    },
    server: {
      title: "Terjadi kesalahan",
      description: "Tidak ada yang tersimpan. Coba lagi.",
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
        "Periodenya sudah ditutup atau datanya berubah. Muat ulang dan coba lagi.",
    },
  },
};
