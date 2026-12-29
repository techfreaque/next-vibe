import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Banding atas pengembalian dana demi keamanan",
  customer: {
    title: "Banding pembayaran",
    refundedTitle: "Kami mengembalikan {{amount}}",
    voidedTitle: "Kami membatalkan pembayaran {{amount}}",
    paidOn: "Pembayaran kartu tanggal {{date}}",
    description:
      "Lihat pembayaran kartu yang kami kembalikan atau batalkan demi keamanan dan pantau status banding Anda.",
    appeal: "Ajukan keberatan dengan verifikasi identitas",
    decidedOn: "Keputusan dicatat pada {{date}}",
    reason:
      "Kami mengembalikan dana karena tidak dapat memastikan bahwa pemilik kartu yang melakukan pembayaran ini.",
    reasonVoided:
      "Kami membatalkan pembayaran ini sebelum kartu Anda ditagih karena tidak dapat memastikan bahwa pemilik kartu yang melakukan pembayaran ini.",
    notStarted: "Belum diajukan",
    approved: "Anda bisa kembali membayar dengan kartu.",
    denied: "Anda masih bisa membayar dengan kripto dan memakai paket gratis.",
  },
  submit: {
    title: "Ajukan banding atas keputusan pembayaran",
    description:
      "Masukkan informasi kartu yang dipakai untuk pembayaran ini. Unggah foto identitas atas nama pemilik kartu dan swafoto saat Anda memegang identitas serta kode yang ditulis tangan. Anda boleh menutupi semua informasi pada identitas kecuali nama dan foto.",
    cardLast4: "Empat digit terakhir kartu",
    issuerCountry: "Negara penerbit kartu",
    countryHelp: "Gunakan kode negara dua huruf, misalnya ID atau SG.",
    documentType: "Jenis identitas",
    document: "Foto identitas",
    selfie: "Swafoto dengan identitas dan kode",
    privacy:
      "Petugas akan meninjau keberatan dan membandingkan foto Anda. Kami menyimpan foto di basis data hingga keputusan dibuat, lalu menghapusnya. Foto tidak dikirim ke penyedia layanan AI.",
    consent:
      "Saya setuju petugas membandingkan wajah saya di swafoto dengan foto pada identitas untuk meninjau banding ini.",
    message: "Apa yang terjadi?",
    send: "Kirim banding",
    done: "Banding Anda sudah kami terima.",
  },
  review: {
    title: "Banding atas pengembalian dana demi keamanan",
    description:
      "Tinjau banding pelanggan atas pembayaran yang dikembalikan demi keamanan.",
    allStatuses: "Semua status",
    clearFilters: "Hapus filter",
    empty: "Tidak ada banding yang cocok dengan filter ini.",
    customer: "ID akun",
    identity: "Verifikasi identitas untuk pengembalian dana ini",
    openProof: "Lihat bukti",
    proofInstructions:
      "Cocokkan nama pemilik kartu dengan identitas, bandingkan foto, lalu periksa kode tulisan tangan sebelum mengambil keputusan.",
    cardMatched: "Digit dan negara penerbit kartu cocok.",
    cardUnverified: "Informasi kartu yang diberikan tidak dapat diverifikasi.",
    noIdentity: "Belum ada catatan verifikasi",
    submittedAt: "Banding diterima",
    decidedAt: "Keputusan dicatat",
    reviewer: "ID peninjau",
    deletedReviewer: "Akun telah dihapus",
    decide: "Putuskan banding",
    decideDescription:
      "Catat hasil peninjauan dan alasan di balik keputusan tersebut.",
    note: "Catatan internal",
    noteHint:
      "Ringkas bukti yang mendasari keputusan. Catatan ini hanya untuk tim internal.",
    save: "Catat keputusan",
    saved: "Keputusan sudah dicatat.",
  },
  fields: {
    transaction: "ID pembayaran",
    status: "Status",
    page: "Halaman",
    more: "Hasil lainnya",
    appealId: "ID banding",
    decision: "Keputusan",
  },
  status: {
    pending: "Menunggu peninjauan",
    approved: "Diterima",
    rejected: "Ditolak",
  },
  decision: {
    approve: "Terima banding",
    reject: "Tolak banding",
  },
  paging: {
    previous: "Halaman sebelumnya",
    next: "Halaman berikutnya",
  },
  errors: {
    webOnly: "Buka keberatan ini di aplikasi untuk melanjutkan.",
    cardUnavailable:
      "Kami tidak dapat mengambil informasi kartu untuk pembayaran ini.",
    proofRequired:
      "Persetujuan memerlukan foto identitas, swafoto, dan informasi kartu yang cocok.",
    validation: "Periksa isian formulir, lalu coba lagi.",
    network: "Koneksi terputus. Coba lagi.",
    unauthorized: "Masuk untuk melanjutkan.",
    forbidden: "Anda memerlukan akses admin untuk meninjau banding.",
    notFound: "Banding ini tidak ditemukan.",
    ineligible:
      "Pengembalian dana untuk pembayaran ini tidak bisa diajukan banding.",
    selfReview: "Admin lain harus meninjau banding Anda.",
    conflict: "Keputusan untuk banding ini sudah tercatat.",
    server: "Permintaan tidak dapat diselesaikan. Coba lagi.",
    unsaved: "Ada perubahan yang belum disimpan.",
  },
};
