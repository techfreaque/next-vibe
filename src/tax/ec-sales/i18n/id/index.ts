import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Rekap penjualan intra-UE",
  description:
    "Penjualan ke perusahaan di negara UE lain, satu baris per nomor PPN pelanggan.",
  company: "Perusahaan",
  coverage:
    "Hanya faktur yang diterbitkan di sini yang dihitung. Tambahkan sendiri penjualan yang dicatat di tempat lain.",
  chooseCompany: "Pilih perusahaan yang penjualannya ingin Anda tinjau.",
  jurisdiction: "Yurisdiksi pajak",
  period: "Periode pelaporan",
  periodFormat: "Masukkan bulan (2026-10) atau triwulan (2026-Q4).",
  issuer: "Nomor PPN Anda, jika ada beberapa",
  loaded: "Rekap penjualan intra-UE siap",
  back: "Kembali",
  vatReturn: "Pelaporan PPN",
  dateRange: "{{from}} hingga {{to}}",
  filingVatId: "Dijual dengan nomor PPN {{vatId}}",
  groups: "Penjualan per penerima",
  unresolved: "Faktur yang perlu ditinjau",
  noGroups: "Tidak ada penjualan ke perusahaan UE pada periode ini",
  vies: "Nomor PPN diambil dari faktur dan belum dicek di daftar UE (VIES).",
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
    unresolved:
      "Selesaikan dulu faktur di bawah, lalu berkas XML dapat disiapkan.",
    empty: "Tidak ada yang perlu dilaporkan untuk periode ini.",
    roundingReview:
      "Nilai bersih penjualan ini nol atau dibulatkan menjadi nol euro. Periksa dokumennya sebelum melapor secara manual.",
    profile:
      "Untuk negara ini, angkanya ada di sini dan Anda melaporkannya sendiri di situs kantor pajak. Tidak ada berkas siap pakai.",
    jurisdiction: "Perusahaan ini belum menetapkan yurisdiksi pajak di UE.",
    period: "Formulir resmi tidak tersedia untuk periode ini.",
    frequency:
      "Periksa frekuensi pelaporan dan pendaftaran PPN untuk periode ini.",
    open: "Periode pelaporan yang dipilih masih berjalan.",
    schema: "Skema XML resmi Slovakia tidak tersedia.",
  },
  issues: {
    snapshot: "Data pajak yang disimpan saat faktur ini diterbitkan tidak ada.",
    original:
      "Nota kredit ini tidak terhubung jelas dengan faktur yang diperbaikinya.",
    issuer:
      "Nomor PPN Anda atau negaranya tidak ada di faktur ini, atau keduanya tidak cocok.",
    recipient:
      "Nomor PPN pelanggan tidak ada atau tidak sesuai untuk penjualan UE.",
    regime:
      "Perlakuan PPN tidak sesuai dengan ketentuan pada tanggal penyerahan.",
    void: "Faktur yang telah diterbitkan dibatalkan. Periksa penyesuaian pajaknya.",
    notice:
      "Tanggal penerima diberi tahu tentang koreksi masih perlu dibuktikan.",
    amount: "Total faktur tidak cocok dengan baris tanpa PPN.",
    currency: "Kurs ke euro untuk faktur ini tidak ada.",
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
