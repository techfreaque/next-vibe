import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    intercompany: "Antarperusahaan",
  },
  fields: {
    companyId: "Perusahaan",
    partnerCompanyId: "Perusahaan mitra",
    partnerCompanyIdHint: "Perusahaan lain milik pemilik yang sama.",
    receivableAccountId: "Piutang ke mitra",
    receivableAccountIdHint:
      "Akun aset untuk utang mitra kepada perusahaan ini.",
    payableAccountId: "Utang ke mitra",
    payableAccountIdHint:
      "Akun kewajiban untuk utang perusahaan ini kepada mitra. Boleh akun kliring yang sama.",
    currency: "Mata uang",
    date: "Tanggal",
    datePlaceholder: "YYYY-MM-DD",
    amount: "Jumlah",
    description: "Keterangan",
    offsetAccountId: "Akun lawan (perusahaan ini)",
    partnerOffsetAccountId: "Akun lawan (mitra)",
    transactionId: "Posting antarperusahaan",
    from: "Dari",
    asOf: "Per tanggal",
  },
  links: {
    title: "Mitra antarperusahaan",
    titleShort: "Mitra antarperusahaan",
    description:
      "Tetapkan akun piutang dan akun utang untuk setiap perusahaan lain milik pemilik yang sama. Posting antara dua perusahaan butuh pemetaan di kedua sisi.",
    success: "Mitra dimuat",
    partners: "Perusahaan mitra",
    show: "Tampilkan mitra",
    empty: "Tidak ada perusahaan lain milik pemilik ini",
    emptyHint:
      "Akuntansi antarperusahaan butuh minimal dua perusahaan milik pemilik yang sama tempat Anda menjadi anggota.",
    state: "Status",
    notMapped: "Belum dipetakan",
    ready: "Siap",
    partnerMissing: "Sisi mitra belum ada",
    edit: "Petakan akun",
  },
  linkSave: {
    title: "Petakan mitra antarperusahaan",
    titleShort: "Pemetaan mitra",
    description:
      "Pilih akun di bagan akun perusahaan ini yang menampung saldo dengan perusahaan mitra.",
    success: "Pemetaan disimpan",
    submit: "Simpan pemetaan",
  },
  post: {
    title: "Posting antarperusahaan",
    titleShort: "Posting antarperusahaan baru",
    description:
      "Membukukan kedua perusahaan sekaligus: perusahaan ini mencatat piutang, mitra mencatat utang. Kedua jurnal terposting atau tidak sama sekali.",
    success: "Kedua perusahaan terbukukan",
    submit: "Bukukan kedua perusahaan",
    companyHint: "Perusahaan yang menagih atau meminjamkan.",
    partnerHint: "Perusahaan yang berutang.",
    amountHint: "Jumlah positif dalam mata uang posting.",
    currencyHint: "Kosong berarti mata uang perusahaan ini.",
    descriptionHint: "Tampil di kedua jurnal.",
    offsetHint: "Akun pendapatan, bank, atau lainnya di perusahaan ini.",
    partnerOffsetHint: "Akun beban, bank, atau lainnya di perusahaan mitra.",
    companyEntry: "Jurnal di perusahaan ini",
    partnerEntry: "Jurnal di perusahaan mitra",
    entryDescription: "Antarperusahaan {{partner}}: {{text}}",
    sectionCompanies: "Perusahaan",
    sectionAmount: "Jumlah",
    sectionAccounts: "Akun lawan",
  },
  list: {
    title: "Posting antarperusahaan",
    titleShort: "Daftar posting antarperusahaan",
    description:
      "Semua posting cermin perusahaan ini dengan mitranya, terbaru lebih dulu.",
    success: "Posting dimuat",
    transactions: "Posting",
    show: "Tampilkan posting",
    empty: "Belum ada posting antarperusahaan",
    emptyHint: 'Buat lewat "Posting antarperusahaan baru".',
    direction: {
      receivable: "Piutang",
      payable: "Utang",
    },
    directionLabel: "Sisi",
    entry: "Jurnal",
    reversed: "Dibalik",
    otherCompany: "Perusahaan lain",
  },
  reverse: {
    title: "Balik posting antarperusahaan",
    titleShort: "Balik",
    description:
      "Membalik kedua jurnal dari posting cermin dalam satu langkah.",
    success: "Kedua jurnal dibalik",
    submit: "Balik kedua jurnal",
    dateHint:
      "Kosong berarti hari ini. Harus berada di periode terbuka pada kedua perusahaan.",
    entryDescription: "Pembalikan: {{text}}",
    which: "Pembukuan",
    choose: "Pilih pembukuan",
    noneTitle: "Tidak ada yang perlu dibalik",
    noneBody:
      "Perusahaan ini tidak punya pembukuan terbuka dengan perusahaan Anda yang lain.",
  },
  elimination: {
    title: "Eliminasi antarperusahaan",
    titleShort: "Eliminasi",
    description:
      "Untuk konsolidasi: memeriksa apakah setiap pasangan perusahaan melihat saldo yang sama, dan menampilkan baris yang menghapus saldo, pendapatan, dan beban antarperusahaan.",
    success: "Eliminasi siap",
    show: "Tampilkan eliminasi",
    companyHint:
      "Perusahaan mana pun di grup. Semua perusahaan milik pemilik yang sama yang bisa Anda buka ikut dihitung.",
    fromHint:
      "Awal periode untuk pendapatan dan beban. Kosong berarti 1 Januari.",
    asOfHint: "Tanggal saldo. Kosong berarti hari ini.",
    companies: "Perusahaan",
    hiddenCompanies: "Perusahaan tanpa akses",
    pairs: "Saldo per pasangan perusahaan",
    balanceLines: "Eliminasi saldo",
    resultLines: "Eliminasi pendapatan dan beban",
    openDifferences: "Selisih terbuka",
    noLines: "Tidak ada yang dieliminasi",
    noLinesHint: "Tidak ada jumlah antarperusahaan pada periode ini.",
    debit: "Debit",
    credit: "Kredit",
    account: "Akun",
    differences: "{{count}} pasangan perusahaan tidak cocok",
    allMatched: "Semua pasangan perusahaan cocok",
    scope: "{{count}} perusahaan, {{from}} sampai {{asOf}}",
    hidden:
      "Perusahaan milik pemilik ini yang tidak dihitung karena Anda bukan anggotanya: {{count}}",
    noPairs: "Belum ada pasangan yang dipetakan",
    noPairsHint: "Petakan dulu mitra antarperusahaan.",
    pair: "Perusahaan",
    companyView: "Perusahaan pertama",
    partnerView: "Perusahaan kedua",
    difference: "Selisih",
    status: {
      matched: "Cocok",
      mismatch: "Selisih",
      linkMissing: "Satu sisi belum dipetakan",
      currency: "Mata uang berbeda",
    },
  },
  errors: {
    validation: {
      title: "Periksa isian",
      description: "Beberapa kolom kosong atau tidak valid.",
    },
    network: {
      title: "Masalah koneksi",
      description: "Permintaan tidak sampai ke server. Coba lagi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk memakai akuntansi antarperusahaan.",
    },
    forbidden: {
      title: "Tidak diizinkan",
      description: "Anda bukan anggota perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Posting antarperusahaan ini tidak ada.",
    },
    server: {
      title: "Antarperusahaan gagal",
      description: "Permintaan tidak bisa diselesaikan. Coba lagi.",
    },
    unknown: {
      title: "Terjadi kesalahan",
      description: "Ada kesalahan tak terduga. Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan Anda dulu.",
    },
    conflict: {
      title: "Sudah berubah",
      description: "Orang lain mengubahnya. Muat ulang lalu coba lagi.",
    },
    partnerNotInGroup:
      "Mitra harus perusahaan lain milik pemilik yang sama tempat Anda menjadi anggota.",
    accountNotInCompany:
      "Kedua akun harus akun aktif yang bisa diposting di perusahaan ini.",
    receivableNotAsset: "Akun piutang harus akun aset.",
    payableNotBalance: "Akun utang harus akun kewajiban atau aset.",
    bookBoth:
      "Anda butuh hak pemilik, admin, atau akuntan di kedua perusahaan.",
    linkMissing: "Petakan dulu akun antarperusahaan di {{company}}.",
    offsetNotInCompany:
      "Akun lawan harus akun aktif yang bisa diposting di {{company}}.",
    noOpenPeriod: "{{company}} tidak punya periode terbuka untuk {{date}}.",
    noOpenPeriodPlain:
      "Salah satu perusahaan tidak punya periode terbuka untuk {{date}}.",
    postFailed: "Jurnal tidak bisa diposting. Periksa akun dan kurs.",
    alreadyReversed: "Posting ini sudah dibalik.",
    fromAfterAsOf: "Tanggal awal tidak boleh setelah tanggal saldo.",
  },
};
