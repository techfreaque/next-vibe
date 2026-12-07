import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Rekap penjualan intra-UE",
  description:
    "Tinjau penjualan antarnegara UE berdasarkan nomor PPN penerima dan jenis transaksi.",
  company: "Perusahaan",
  coverage:
    "Rekap ini mencakup faktur yang sudah terbit. Cocokkan secara terpisah transaksi wajib lapor yang tercatat di tempat lain.",
  chooseCompany: "Pilih perusahaan yang penjualannya ingin Anda tinjau.",
  jurisdiction: "Yurisdiksi pajak",
  period: "Periode pelaporan",
  periodFormat: "Masukkan bulan (2026-10) atau triwulan (2026-Q4).",
  issuer: "Nomor PPN penerbit",
  loaded: "Rekap penjualan intra-UE siap",
  back: "Kembali",
  vatReturn: "Pelaporan PPN",
  dateRange: "{{from}} hingga {{to}}",
  filingVatId: "Nomor PPN penerbit {{vatId}}",
  groups: "Penjualan per penerima",
  unresolved: "Faktur yang perlu ditinjau",
  noGroups: "Tidak ada penjualan yang terklasifikasi pada periode ini",
  vies: "Nomor PPN diambil dari dokumen yang telah diterbitkan. Status VIES belum terverifikasi.",
  originalInvoice: "Faktur asli",
  tags: {
    tax: "Pajak",
    eu: "Penjualan intra-UE",
  },
  categories: {
    goods: "Penyerahan barang intra-UE",
    services: "Jasa dengan PPN ditanggung penerima",
    triangular: "Transaksi segitiga",
  },
  availability: {
    review:
      "Setelah memeriksa bukti, Anda dapat menyiapkan XML untuk Slovakia.",
    unresolved: "Lengkapi bukti yang masih kurang sebelum menyiapkan XML.",
    empty:
      "Tidak ada transaksi yang perlu dilaporkan untuk nomor PPN dan periode ini.",
    roundingReview:
      "Nilai bersih penjualan ini nol atau dibulatkan menjadi nol euro. Periksa dokumennya sebelum melapor secara manual.",
    profile:
      "Untuk negara ini, faktur dapat ditinjau. XML resmi belum tersedia.",
    jurisdiction: "Perusahaan ini belum menetapkan yurisdiksi pajak di UE.",
    period: "Formulir resmi tidak tersedia untuk periode ini.",
    frequency:
      "Periksa frekuensi pelaporan dan pendaftaran PPN untuk periode ini.",
    open: "Periode pelaporan yang dipilih masih berjalan.",
    schema: "Skema XML resmi Slovakia tidak tersedia.",
  },
  issues: {
    snapshot: "Data pajak yang dicatat saat faktur diterbitkan tidak tersedia.",
    original:
      "Faktur asli atau tautan ke nota kredit hilang atau tidak sesuai.",
    issuer:
      "Nomor PPN atau negara pendaftaran penerbit hilang atau tidak sesuai.",
    recipient:
      "Nomor PPN penerima hilang atau berada di luar cakupan PPN UE untuk transaksi ini.",
    regime:
      "Perlakuan PPN tidak sesuai dengan ketentuan pada tanggal penyerahan.",
    void: "Faktur yang telah diterbitkan dibatalkan. Periksa penyesuaian pajaknya.",
    notice:
      "Tanggal penerima diberi tahu tentang koreksi masih perlu dibuktikan.",
    amount: "Total faktur tidak cocok dengan jumlah baris tanpa PPN.",
    currency: "Bukti konversi resmi ke euro belum tersedia.",
    advance:
      "Ada uang muka untuk jasa ini. Periksa dasar pengenaan pajak dan tanggalnya.",
    taxPoint: "Bukti tanggal terutangnya PPN belum memadai.",
  },
  filing: {
    title: "Siapkan XML untuk Slovakia",
    description: "Buat laporan awal SVDPHv20 dari faktur yang sudah diperiksa.",
    reference: "Referensi dokumen rekonsiliasi",
    confirm:
      "Saya sudah mencocokkan laporan pertama untuk nomor PPN dan periode ini.",
    checklist:
      "Periksa pendaftaran PPN pada tanggal terkait, bukti penyerahan, pemberitahuan koreksi, uang muka jasa, dan frekuensi pelaporan. Cocokkan juga transaksi di luar faktur. Gunakan formulir resmi untuk call-off stock, pemindahan barang milik sendiri, perwakilan pajak, dan perubahan laporan.",
    download: "Unduh XML",
    copy: "Salin XML",
    copied: "XML disalin",
    copyError: "XML gagal disalin",
    ready: "XML SVDPHv20 telah divalidasi",
    evidence: "Bukti pelaporan",
    prepare: "Validasi dan siapkan XML",
  },
  errors: {
    validation: "Periksa periode, nomor PPN, dan bukti pelaporan.",
    unauthorized: "Masuk untuk melihat rekap penjualan intra-UE.",
    forbidden: "Anda tidak memiliki akses ke perusahaan atau tindakan ini.",
    notFound: "Perusahaan tidak tersedia.",
    conflict: "Bukti pelaporan telah berubah. Muat ulang laporan.",
    server: "Rekap penjualan intra-UE gagal disiapkan.",
    network: "Periksa sambungan dan coba lagi.",
    unknown: "Permintaan tidak dapat diselesaikan.",
    unsaved: "Ada perubahan yang belum disimpan.",
    tooMany: "Faktur dalam pilihan ini terlalu banyak.",
    review:
      "Konfirmasi hasil pemeriksaan dan masukkan referensi dokumen rekonsiliasi.",
    xml: "XML gagal divalidasi dengan skema resmi. Tidak ada berkas yang dibuat.",
  },
};
