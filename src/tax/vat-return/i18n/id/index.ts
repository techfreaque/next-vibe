import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { tax: "Pajak", vatReturn: "Pelaporan PPN" },
  title: "Draf laporan PPN",
  titleShort: "Draf laporan PPN",
  description: "Siapkan draf laporan PPN dan ekspor angkanya untuk ditinjau.",
  company: {
    label: "Perusahaan",
    description: "Perusahaan yang akan dilaporkan",
  },
  workflow: {
    filingDue: "Laporkan SPT paling lambat {{date}} sesuai tenggat umum.",
    excludedNotice:
      "Pajak sebesar {{amount}} belum masuk draf. Periksa dokumen yang ditandai.",
    openOriginals: "Buka dokumen asli",
    handOver: "Serahkan pembukuan dan dokumen (DATEV)",
    documents: "Lihat faktur dan bukti transaksi",
    adviser: "Untuk konsultan pajak",
    overview: "Ringkasan",
    detail: "SPT dan pelaporan",
    scope:
      "Ini bukti transaksi yang dicatat untuk periode ini. Pajak beberapa pembelian dihitung terpisah. Nilai yang tidak masuk draf sudah ditandai.",
    empty: "Tidak ada bukti transaksi yang cocok.",
    search: "Cari berdasarkan nomor bukti transaksi",
    more: "Lihat bukti lainnya",
    file: "Unduh tabel untuk konsultan pajak",
    saved:
      "Tabel siap diunduh. Berikan kepada konsultan pajak bersama dokumen asli dan bahas bagian yang ditandai. SPT masih perlu dilaporkan.",
    draft: "Draf · periksa jumlahnya sebelum membayar",
    source: "Jenis dokumen",
    date: "Tanggal yang dihitung",
    tax: "Jumlah pajak",
    excluded: "Tidak masuk draf",
    separate: "Pajak dihitung terpisah",
    fileTooLarge:
      "Tabel terlalu besar. Unduh tabel SPT dan periksa bukti transaksi secara terpisah.",
    reference: "Nomor dokumen",
    taxBase: "Jumlah sebelum pajak",
    noPayment: "Tidak ada yang harus dibayar",
    periodError: "Pilih periode yang valid.",
  },
  period: {
    label: "Periode",
    description:
      "Bulan atau kuartal. Usaha kecil di Jerman juga dapat memilih tahun kalender.",
    month: "{{month}} {{year}}",
    quarter: "Q{{quarter}} {{year}}",
  },
  disclaimer: "Periksa angkanya sebelum mengirim laporan lewat portal pajak.",
  summary: "{{company}}, {{from}} sampai {{to}}",
  formats: {
    DE_UST_ANNUAL: "SPT PPN tahunan Jerman",
    SK_DPH: "Lembar kerja SPT PPN Slovakia (format DPHv25)",
    DE_USTVA: "SPT PPN masa Jerman (UStVA)",
    DE_EUR_SMALL_BUSINESS: "Ringkasan EÜR untuk usaha kecil (§ 19 UStG)",
    AT_UVA: "SPT PPN Austria (U30)",
    AT_EA_SMALL_BUSINESS:
      "Ringkasan penerimaan dan pengeluaran (§ 6 Abs. 1 Z 27 UStG)",
    GENERIC_VAT: "Ringkasan laporan PPN menurut tarif",
  },
  dueByFormat: {
    DE_UST_ANNUAL:
      "Ketik angkanya ke SPT PPN tahunan di Mein ELSTER. Pembayaran di muka Anda masih akan dikurangkan.",
    SK_DPH:
      "Tenggat pengiriman elektronik jatuh pada tanggal 25 bulan berikutnya.",
    DE_USTVA: "Kirim melalui ELSTER paling lambat tanggal 10 bulan berikutnya.",
    DE_EUR_SMALL_BUSINESS:
      "Ajukan EÜR tahunan bersama laporan pajak penghasilan.",
    AT_UVA:
      "Kirim melalui FinanzOnline paling lambat tanggal 15 pada bulan kedua setelah periode pelaporan.",
    AT_EA_SMALL_BUSINESS:
      "Ringkasan penerimaan dan pengeluaran tahunan untuk usaha kecil.",
    GENERIC_VAT:
      "Periksa tenggat pelaporan yang ditetapkan otoritas pajak setempat.",
  },
  smallBusiness: {
    title: "Usaha kecil yang mendapat pembebasan ini tidak wajib melapor PPN",
    body: {
      DE_UST_ANNUAL: "",
      SK_DPH: "Perusahaan ini tidak terdaftar sebagai wajib PPN.",
      DE_USTVA: "Perusahaan tidak wajib mengajukan UStVA berkala.",
      DE_EUR_SMALL_BUSINESS:
        "Pengecualian § 19 berlaku untuk penjualan. Laporkan PPN yang terutang berdasarkan § 13b untuk periode terkait. Ringkasan EÜR ada di bawah.",
      AT_UVA: "Perusahaan tidak wajib mengajukan UVA berkala.",
      AT_EA_SMALL_BUSINESS:
        "Perusahaan ini memakai skema pembebasan usaha kecil berdasarkan § 6 Abs. 1 Z 27 UStG. Ringkasan penerimaan dan pengeluaran untuk periode ini tersedia di bawah.",
      GENERIC_VAT: "Rezim pajak ini tidak mewajibkan pelaporan PPN.",
    },
  },
  xmlSection: {
    SK_DPH: "Laporan kontrol (KV DPH)",
    DE_USTVA: "XML UStVA untuk ELSTER",
    DE_EUR_SMALL_BUSINESS: "Ekspor XML",
    AT_UVA: "XML UVA (U30) untuk FinanzOnline",
    AT_EA_SMALL_BUSINESS: "Ekspor XML",
    GENERIC_VAT: "Ekspor XML",
  },
  enums: {
    vatXmlValidation: {
      noXml: "Laporan ini hanya tersedia dalam format CSV.",
      portalUpload:
        "Unduh berkas, masuk ke Mein ELSTER, buka laporan PPN di muka (UStVA), lalu pilih unggah data formulir. Portal mengisi kolom dan memeriksanya. Bandingkan angkanya dan kirim laporan dari sana. Sebelum itu laporan belum disampaikan.",
      draftOnly: "Draf XML yang belum divalidasi tersedia untuk ditinjau.",
      unsupportedPeriod:
        "Skema XML untuk periode ini belum didukung. Gunakan formulir yang berlaku untuk periode tersebut.",
      validatorUnavailable:
        "Layanan validasi XML sedang tidak tersedia. Coba lagi nanti.",
      schemaUnavailable: "Skema XML lokal tidak tersedia. Coba lagi nanti.",
      invalid:
        "Berkas XML tidak lolos pemeriksaan XSD. Periksa data perusahaan dan transaksi.",
      valid:
        "Berkas XML lolos pemeriksaan XSD. Periksa angkanya sebelum mengirim laporan.",
    },
  },
  headline: {
    title: "Ringkasan",
    outputVat: "PPN keluaran",
    outputVatHint: "Dipungut dari pelanggan, termasuk reverse charge",
    inputVat: "PPN masukan",
    inputVatHint: "Dibayar pada tagihan pemasok, dapat dikreditkan",
    netDue: "PPN kurang bayar",
    refund: "PPN lebih bayar",
  },
  reconciliation: {
    openDocument: "Buka dokumen",
    hide: "Sembunyikan",
    show: "Tampilkan",
    uncheckedHint:
      "Dokumen ini dibukukan tanpa data pajaknya, misalnya lewat impor. Jumlahnya sudah masuk laporan. Bandingkan PPN dengan dokumen asli.",
    unchecked: "Tidak bisa diperiksa otomatis: {{count}}",
    differences: "Tidak cocok: {{count}}",
    allGood: "Semua dokumen cocok dengan pembukuan.",
    title: "Pemeriksaan sebelum lapor",
    summary: "{{affected}} dari {{checked}} dokumen perlu dilihat.",
    empty:
      "Tidak ada faktur penjualan atau pembelian yang dibukukan pada masa pajak ini.",
    scope: "PPN di setiap faktur dibandingkan dengan yang dibukukan.",
    profileUnavailable:
      "Profil PPN untuk negara perusahaan ini belum tersedia.",
    sourceDelta: "Selisih pada dokumen {{amount}}",
    inputDelta: "Selisih pajak masukan {{amount}}",
    outputDelta: "Selisih pajak keluaran {{amount}}",
    reversal: "Pembalikan",
    taxDate: "Tanggal pajak {{date}}",
    line: "Baris {{number}}",
    openJournal: "Buka jurnal",
    document: {
      invoice: "Faktur penjualan",
      creditNote: "Nota kredit",
      bill: "Faktur pemasok",
      expenseReport: "Laporan pengeluaran",
      supplierCreditNote: "Nota kredit pemasok",
    },
    reason: {
      sourceAmount: "PPN baris ini tidak sama dengan jumlah × harga × tarif.",
      postedAmount: "PPN di pembukuan berbeda dengan dokumen.",
      unresolvedRate: "Apakah tarif PPN ini benar untuk negara dan tanggalnya?",
      missingHistory: "Dokumen ini tidak menyimpan data pajak.",
      missingLines: "Dokumen ini tidak punya baris untuk diperiksa.",
      sourceTotals: "Jumlah baris tidak sama dengan total dokumen.",
      missingPosting: "Dokumen ini belum dibukukan.",
      postingLink: "Periksa tautan antara dokumen dan entri jurnal.",
      postingPeriod: "Tanggal entri berada di luar periode akuntansi terkait.",
      postingCurrency:
        "Mata uang PPN yang dibukukan berbeda dari mata uang pada bukti.",
      reversalLink: "Periksa tautan ke entri jurnal asli.",
      reverseCharge:
        "Pastikan dasar pengenaan, tarif, tanggal, atau hak pengkreditan PPN atas mekanisme pemungutan oleh pembeli.",
      reversalAmount: "Pembalikan PPN berbeda dari pembukuan awal.",
    },
    amount: {
      source: "Hasil hitung {{expected}} · Dicatat {{actual}}",
      input:
        "Pajak masukan yang semestinya {{expected}} · Dibukukan {{actual}}",
      output:
        "Pajak keluaran yang semestinya {{expected}} · Dibukukan {{actual}}",
      review: "Semestinya {{expected}} · Dicatat {{actual}}",
    },
  },
  xmlValidation: {
    title: "Berkas XML untuk pelaporan",
    schema: "Skema",
    worksheetOutOfPeriod:
      "Lembar kerja ini mengikuti format DPHv25 yang berlaku sejak Juli 2025. Periksa formulir yang berlaku untuk periode pilihan Anda.",
  },
  lines: {
    title: "Baris laporan",
    line: "Baris",
    meaning: "Keterangan",
    rate: "Tarif",
    form: {
      deKz81: "Penjualan kena pajak tarif 19%",
      deKz86: "Penjualan kena pajak tarif 7%",
      deKz41: "Penyerahan barang bebas pajak ke perusahaan UE",
      deKz43:
        "Penjualan bebas pajak lain dengan pengkreditan pajak masukan (ekspor)",
      deKz21: "Jasa ke perusahaan UE, tidak kena pajak di Jerman",
      deKz45:
        "Penjualan lain yang kena pajak di luar negeri (pelanggan di luar UE, OSS)",
      deKz48: "Penjualan bebas pajak tanpa pengkreditan pajak masukan",
      deKz46: "Jasa dari pemasok UE (PPN Anda yang bayar)",
      deKz84: "Pembelian lain yang PPN-nya Anda bayar (reverse charge)",
      deKz66: "Pajak masukan dari faktur pemasok",
      deKz67: "Pajak masukan atas pembelian reverse charge",
      deKz83: "PPN yang harus dibayar atau dikembalikan",
      deKz816: "PPN setahun sebelum dikurangi pembayaran di muka",
      deKz846: "Jasa dari pemasok UE (PPN Anda yang bayar)",
      deKz877: "Pembelian lain yang PPN-nya Anda bayar (reverse charge)",
      deZeile74: "Total PPN reverse charge sebelum angsuran",
      eurRevenue: "Total penerimaan usaha",
      eurExpenses: "Total pengeluaran usaha",
      eurResult: "Laba atau rugi",
      atKz000: "Total nilai neto seluruh penjualan",
      atKz011: "Ekspor bebas pajak",
      atKz017: "Penyerahan barang bebas pajak ke perusahaan UE",
      atKz022: "Penjualan tarif normal 20%",
      atKz029: "Penjualan tarif turun 10%",
      atKz006: "Penjualan tarif turun 13%",
      atKz057: "PPN terutang atas pembelian reverse charge",
      atKz060: "Total pajak masukan",
      atKz095: "PPN yang harus dibayar atau dikembalikan",
      outRate: "Penjualan kena pajak tarif {{rate}}%",
      outZero: "Penjualan tarif nol, ekspor, dan bebas pajak",
      reverseCharge: "Pembelian yang PPN-nya Anda bayar (reverse charge)",
      outTotal: "Total PPN keluaran",
      inputVat: "Pajak masukan yang dapat dikreditkan",
      netPayable: "PPN yang harus dibayar",
      netRefundable: "PPN yang dikembalikan",
    },
    base: "Dasar pengenaan pajak",
    amount: "Jumlah",
    r01: "Dasar pengenaan pajak 19 %",
    r02: "PPN 19 %",
    r01a: "Dasar pengenaan pajak 5 %",
    r02a: "PPN 5 %",
    r03: "Dasar pengenaan pajak 23 %",
    r04: "PPN 23 %",
    r09: "Dasar pengenaan pajak reverse charge 19 % (penerima wajib membayar pajak)",
    r10: "PPN reverse charge 19 %",
    r09a: "Dasar pengenaan pajak reverse charge 5 %",
    r10a: "PPN reverse charge 5 %",
    r09b: "Dasar pengenaan pajak reverse charge 23 %",
    r10b: "PPN reverse charge 23 %",
    r13: "Penyerahan yang dibebaskan dari pajak",
    r14: "bagian penyerahan barang di dalam Uni Eropa (§ 43)",
    r15: "bagian ekspor (§§ 46, 47)",
    r17: "Total PPN keluaran",
    r18: "PPN masukan yang dikreditkan 19 %",
    r18a: "PPN masukan yang dikreditkan 5 %",
    r19: "PPN masukan yang dikreditkan 23 %",
    r20: "bagian faktur domestik 19 %",
    r20a: "bagian faktur domestik 5 %",
    r21: "bagian faktur domestik 23 %",
    r24: "Koreksi dasar pengenaan pajak (nota kredit, § 25)",
    r25: "Koreksi PPN (nota kredit, § 25)",
    r28: "Koreksi PPN yang dikreditkan (§ 53)",
    r32: "PPN kurang bayar",
    r33: "PPN lebih bayar (pengembalian)",
  },
  sections: {
    title: "Laporan kontrol",
    section: "Bagian",
    count: "Baris",
    A1: "A.1 Faktur keluaran untuk wajib PPN",
    A2: "A.2 Faktur keluaran dengan reverse charge domestik",
    B1: "B.1 Faktur masukan dengan pajak terutang oleh penerima",
    B2: "B.2 Faktur masukan domestik dengan pengkreditan PPN",
    B31: "B.3.1 Faktur sederhana yang diterima (total)",
    C1: "C.1 Nota kredit yang diterbitkan",
    C2: "C.2 Nota kredit yang diterima",
    D1: "D.1 Omzet yang tercatat di mesin kasir fiskal",
    D2: "D.2 Penyerahan lainnya (pelanggan tanpa ID PPN)",
  },
  warnings: {
    direction: {
      sales: "Faktur penjualan",
      posSales: "Penjualan kasir",
      creditNotes: "Nota kredit",
      purchases: "Tagihan pemasok",
      reverseCharge: "PPN yang wajib disetor penerima",
      nonDeductible: "Tidak dapat dikreditkan",
    },
    noRate: "tanpa tarif PPN",
    rowAmounts: "{{net}} neto, PPN {{tax}}",
    unclassifiedReverseCharge:
      "Periksa dasar pajak dalam EUR dan negara pemasok pada {{count}} transaksi pungut sendiri sebelum melapor.",
    noVatId:
      "Perusahaan belum memiliki ID PPN yang valid di pengaturan. Tambahkan ID sebelum mengirim laporan.",
    taxNumberState:
      "Nomor pajak tidak cocok dengan negara bagian perusahaan, atau negara bagiannya belum diisi. Periksa keduanya di data perusahaan, lalu kami buat berkas untuk ELSTER.",
    noTaxId:
      "Nomor pajak (Steuernummer) belum tercantum. Tambahkan di pengaturan perusahaan sebelum mengekspor laporan untuk ELSTER.",
    customerVatIds:
      "{{count}} faktur untuk pelanggan tanpa ID PPN dilaporkan di D.2.",
    unmappedRates:
      "{{count}} jumlah memakai tarif PPN yang tidak punya baris di laporan ini. Jumlah itu tidak termasuk dalam angka di bawah.",
    b32Required:
      "PPN masukan yang dikreditkan dari faktur sederhana sudah mencapai 3.000 EUR. Rinci per pemasok di B.3.2 sebelum mengirim laporan.",
    waitingCorrections:
      "{{count}} tagihan dibayar dengan potongan dan faktur koreksinya belum ada. PPN dikembalikan setelah faktur itu tiba. Masukkan di tagihannya.",
    correctionsWithoutDocument:
      "{{count}} koreksi PPN dibukukan tanpa faktur koreksi. Koreksi itu masuk laporan ini, tetapi tidak tercantum di laporan kontrol.",
    exemptDocuments:
      "{{count}} dokumen penjualan terbit tanpa PPN dengan aturan lama. Catat PPN penjualan lama di rezim PPN perusahaan, jika tidak PPN itu tidak masuk di sini.",
    taxWithoutDocument:
      "Entri dengan PPN tetapi tanpa faktur di sistem: {{count}}. Pajaknya belum masuk ke jumlah di atas. Tambahkan fakturnya atau tanyakan ke konsultan pajak cara melaporkannya.",
    missingRates:
      "{{count}} bulan penjualan dalam mata uang asing tidak punya kurs dan tidak termasuk di bawah. Muat kurs ECB dulu.",
  },
  actions: {
    downloadValidatedXml: "Unduh XML tervalidasi",
    downloadPortalXml: "Unduh berkas untuk ELSTER",
    copyPortalXml: "Salin berkas untuk ELSTER",
    downloadDraftXml: "Unduh draf XML",
    copyValidatedXml: "Salin XML tervalidasi",
    copyDraftXml: "Salin draf XML",
    downloadEur: "Unduh CSV EÜR",
    openFilings: "Buka register pelaporan",
    openPortal: "Buka {{portal}}",
    downloadXml: "Unduh XML",
    downloadCsv: "Unduh CSV",
    openCompanySettings: "Buka pengaturan perusahaan",
    showXml: "Tampilkan XML",
    hideXml: "Sembunyikan XML",
    copy: "Salin",
    copied: "Tersalin",
    copyError: "Gagal menyalin. Pilih teks, lalu salin secara manual.",
    openLedgerVat: "Buka PPN di buku besar",
    openJournal: "Buka jurnal",
  },
  back: "Kembali",
  loading: "Menyiapkan draf laporan PPN…",
  pickCompany: "Pilih perusahaan untuk menyiapkan draf laporan PPN.",
  empty: "Tidak ada dokumen terkait pada periode ini.",
  errors: {
    validation: {
      title: "Permintaan tidak valid",
      description: "Pilih perusahaan dan bulan atau kuartal yang valid.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk menyiapkan laporan PPN.",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Anda bukan anggota perusahaan ini.",
    },
    notFound: {
      title: "Perusahaan tidak ditemukan",
      description: "Perusahaan tidak ada atau berstatus nonaktif.",
    },
    conflict: {
      title: "Konflik",
      description: "Data berubah saat laporan disiapkan. Coba lagi.",
    },
    server: {
      title: "Gagal menyiapkan laporan",
      description: "Gagal menyiapkan laporan PPN. Coba lagi.",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Periksa koneksi, lalu coba lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan. Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan terlebih dahulu.",
    },
  },
  success: {
    title: "Laporan PPN siap",
    description:
      "Baris laporan dan file ekspor sesuai dengan dokumen yang tersimpan.",
  },
};
