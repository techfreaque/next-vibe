import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    acquisitionCostByCurrency: "Harga beli aset, tanpa PPN",
  },
  list: {
    empty: "Belum ada aset",
    emptyHint: "Catat pembelian untuk membuat rencana penyusutannya.",
    title: "Register aset tetap",
    description: "Cari aset perusahaan dan lihat rencana penyusutan bukunya.",
  },
  detail: {
    title: "Rincian aset",
    description:
      "Tinjau data aset, proyeksi nilai buku, dan status verifikasi pajak.",
  },
  create: {
    title: "Tambah aset tetap",
    description:
      "Catat barang yang dibeli perusahaan untuk dipakai bertahun-tahun: harga, lokasi, penanggung jawab, lalu penyusutannya.",
    submit: "Tambah aset",
    book: "Bukukan pembelian",
  },
  edit: {
    title: "Ubah aset",
    description:
      "Koreksi data perolehan sebelum aset mulai digunakan. Nama, lokasi, dan penanggung jawab masih bisa diubah saat aset digunakan.",
    submit: "Simpan",
  },
  commission: {
    title: "Mulai gunakan aset",
    description:
      "Tetapkan awal penyusutan buku, umur manfaat, dan nilai residu. Data keuangan dikunci saat aset mulai digunakan.",
  },
  retire: {
    title: "Keluarkan aset dari penggunaan",
    description:
      "Masukkan tanggal dan alasan penghentian. Penyusutan buku berjalan hingga sehari sebelum tanggal tersebut.",
  },
  fields: {
    companyId: "Perusahaan",
    id: "ID aset",
    inventoryNumber: "Nomor inventaris",
    name: "Nama aset",
    acquisitionCost: "Harga beli tanpa PPN",
    currency: "Mata uang",
    acquiredOn: "Dibeli pada",
    location: "Lokasi",
    responsiblePerson: "Penanggung jawab",
    status: "Status",
    commissionedOn: "Tanggal mulai digunakan",
    depreciationStartOn: "Awal penyusutan buku",
    usefulLifeMonths: "Umur manfaat dalam bulan",
    residualValue: "Nilai residu",
    retiredOn: "Tanggal penghentian",
    retirementReason: "Alasan penghentian",
    revision: "Versi aset",
    search: "Cari berdasarkan nama atau nomor inventaris",
    page: "Halaman",
    pageSize: "Aset per halaman",
    total: "Aset yang ditemukan",
    depreciableBase: "Dasar penyusutan",
    terminalNetBookValue: "Nilai buku pada akhir rencana",
    periodStart: "Hari pertama penyusutan",
    periodEnd: "Hari terakhir penyusutan",
    fiscalYearStartOn: "Awal tahun buku",
    depreciation: "Penyusutan",
    accumulatedDepreciation: "Akumulasi penyusutan",
    netBookValue: "Nilai buku bersih",
    countryProfile: "Profil negara",
    taxVerification: "Verifikasi penyusutan pajak",
  },
  status: {
    acquired: "Diperoleh",
    commissioned: "Sedang digunakan",
    retired: "Dihentikan",
  },
  tax: {
    needsVerification: "Perlakuan pajak Slovakia perlu diverifikasi",
    unavailable: "Belum ada jadwal pajak terverifikasi untuk profil negara ini",
  },
  book: {
    title: "Rencana penyusutan buku",
    policy:
      "Penyusutan garis lurus per hari kalender sejak tanggal pilihan. Nilai bulanan memakai pembulatan kumulatif hingga empat desimal.",
    awaiting: "Rencana buku muncul setelah aset mulai digunakan.",
  },
  format: {
    date: "Gunakan format YYYY-MM-DD.",
    amount: "Gunakan titik dan maksimal empat angka desimal.",
    currency: "Masukkan kode mata uang tiga huruf, misalnya IDR.",
  },
  feedback: {
    done: "Tersimpan",
    loaded: "Data aset dimuat",
    empty: "Tidak ada aset yang cocok.",
    pickCompany: "Pilih perusahaan untuk melihat asetnya.",
    missing: "Aset tidak ditemukan di perusahaan ini.",
    duplicate: "Nomor inventaris ini sudah digunakan di perusahaan ini.",
    stale: "Data aset berubah. Buka kembali sebelum menyimpan.",
    state: "Status aset saat ini tidak mengizinkan tindakan ini.",
    frozen:
      "Biaya, mata uang, dan tanggal perolehan terkunci setelah aset mulai digunakan.",
    commissionDate:
      "Tanggal mulai penggunaan harus sama dengan atau setelah perolehan. Penyusutan buku harus dimulai pada tanggal mulai penggunaan atau sesudahnya.",
    residual: "Nilai residu tidak boleh melebihi biaya perolehan.",
    lowValueExpensed:
      "Aset ini sudah dibebankan langsung sebagai aset bernilai rendah. Aset tetap tercatat, tetapi tidak bisa dipakai untuk penyusutan.",
    retireDate:
      "Tanggal penghentian harus sama dengan atau setelah tanggal mulai penggunaan.",
    fiscal:
      "Tetapkan bulan awal tahun buku yang valid untuk perusahaan terlebih dahulu.",
    validation: "Periksa data aset.",
    signIn: "Masuk untuk mengakses register.",
    forbidden: "Peran Anda di perusahaan tidak mengizinkan tindakan ini.",
    error: "Register gagal menyelesaikan permintaan.",
    network: "Periksa koneksi dan coba lagi.",
    unsaved: "Ada perubahan yang belum disimpan.",
  },
  workflow: {
    bookDepreciation: "Catat penurunan nilai di pembukuan",
    options: "Rincian lain",
    view: "Lihat aset",
    amountError:
      "Masukkan harga di atas nol dengan paling banyak empat angka desimal.",
    purchaseSaved: "{{name}} seharga {{amount}} tersimpan",
    purchaseNext:
      "Tentukan lama pemakaian untuk melihat nilainya nanti. Pembelian masih perlu dicatat di pembukuan.",
    plan: "Perkirakan nilai aset",
    durationHelp:
      "Berapa lama aset akan dipakai? Masukkan jumlah bulan, misalnya 36 untuk tiga tahun.",
    showValue: "Simpan dan lihat nilai",
    planSaved: "Perkiraan nilai tersimpan",
    planNext:
      "Aset sekarang digunakan. Buka aset untuk melihat perubahan nilainya.",
    yearEnd: "Perkiraan nilai buku pada {{date}}",
    yearEndHelp:
      "Ini adalah nilai di pembukuan setelah pengurangan yang diperkirakan karena pemakaian. Harga jual bisa berbeda.",
    recordSale: "Catat penjualan",
    sold: "Terjual",
    endSaved: "Akhir pemakaian tercatat",
    endNext: "Anda bisa mencatat transaksi ini di pembukuan secara terpisah.",
    bookSale: "Bukukan penjualan",
    purchaseDetails: "Rincian pembelian",
    monthByMonth: "Nilai per bulan",
    useFrom: "Mulai dipakai pada {{date}}",
  },
  navigation: {
    previous: "Halaman sebelumnya",
    next: "Halaman berikutnya",
  },
};
