import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Kontak mitra",
  pacing: {
    title: "Batas pengiriman untuk kontak mitra",
    titleShort: "Batas pengiriman",
    description:
      "Lihat jumlah pengiriman per hari UTC, email yang terpental, dan sisa kuota.",
  },
  verify: {
    title: "Verifikasi alamat kontak",
    titleShort: "Verifikasi alamat",
    description:
      "Periksa penolakan kontak dan riwayat email terpental. Pemeriksaan langsung menghubungi server penerima.",
  },
  cold: {
    title: "Kirim email pertama",
    titleShort: "Kirim email pertama",
    description:
      "Lihat pratinjau antrean atau kirim daftar yang sudah ditinjau setelah pemeriksaan langsung.",
  },
  followup: {
    title: "Kirim tindak lanjut",
    titleShort: "Kirim tindak lanjut",
    description:
      "Lihat pratinjau antrean atau kirim tindak lanjut setelah memeriksa email awal dan balasannya.",
  },
  run: "Jalankan",
  configMissing:
    "Siapkan direktori kontak pribadi dan kotak surat di mesin pengirim.",
  queueMissing: "Periksa nama antrean dan jalur cache jika digunakan.",
  fields: {
    address: "Alamat email",
    live: "Periksa langsung ke server email",
    source: "Nama berkas atau folder antrean",
    execute: "Kirim antrean yang sudah ditinjau",
    skip: "ID yang dilewati, pisahkan dengan spasi atau koma",
    scheduled: "Jalankan hanya pada tanggal UTC antrean",
    strictWindow: "Gunakan rentang waktu tindak lanjut yang ketat",
    stopFile:
      "Jalur berkas penghentian di direktori kontak, dipisahkan dengan koma",
    overdueFirstTouch: "Tanggal kontak pertama tambahan yang diizinkan (UTC)",
    verificationCache: "Jalur cache verifikasi di direktori kontak",
    coldSent: "Email pertama terkirim hari ini",
    followupsSent: "Tindak lanjut terkirim hari ini",
    coldReserved: "Email pertama yang pengirimannya belum terkonfirmasi",
    followupsReserved: "Tindak lanjut yang pengirimannya belum terkonfirmasi",
    bounced: "Email terpental yang tercatat hari ini",
    verified: "Alamat terverifikasi dalam periode ini",
    verifiedBounced: "Email terpental dari alamat terverifikasi",
    allSent: "Alamat yang dihubungi dalam periode ini",
    allBounced: "Alamat dengan email terpental dalam periode ini",
    coldMode: "Status pengiriman email pertama",
    coldCap: "Batas harian email pertama",
    followupCap: "Batas harian tindak lanjut",
    followupOpen: "Kuota tindak lanjut masih tersedia",
    status: "Status verifikasi",
    reason: "Alasan",
    result: "Hasil pengiriman",
    queued: "Entri antrean",
    ready: "Memenuhi syarat di pratinjau",
    skipped: "Dilewati",
    sent: "Terkirim",
    held: "Ditahan karena verifikasi atau kebijakan penyedia email",
    deferred: "Ditunda",
    sentCopyFailures: "Salinan belum tersimpan di folder Terkirim",
    crmFailures: "Kontak belum tercatat di riwayat CRM",
  },
  status: {
    verified: "Terverifikasi",
    unverified: "Belum terverifikasi",
    fail: "Ditolak",
  },
  reason: {
    syntax: "Alamat email tidak valid",
    optOut: "Penerima memilih berhenti dihubungi",
    junk: "Alamat contoh atau otomatis",
    bounced: "Alamat atau domain pernah memantulkan email",
    cache: "Hasil dari cache verifikasi",
    offline: "Cache belum punya hasil terbaru",
    dnsUnavailable: "Pencarian DNS tidak tersedia",
    noMx: "Domain tidak memiliki server email",
    parked: "Server email parkir atau penerusan",
    confirmed: "Server email mengonfirmasi alamat",
    nonexistent: "Server email menolak kotak surat",
    catchAll: "Domain menerima semua alamat",
    inconclusive: "Server email tidak memberi jawaban pasti",
    domainHold: "Pengiriman ke penyedia ditahan",
  },
  mode: {
    open: "Terbuka",
    verifiedOnly: "Hanya alamat terverifikasi",
    trickle: "Pengiriman terbatas untuk alamat terverifikasi",
    coldCap: "Batas harian email pertama tercapai",
    hardStop: "Email pertama ditahan karena terpental",
    trickleCap: "Batas gelombang tercapai",
  },
  result: {
    complete: "Selesai",
    stopped: "Dihentikan",
    sendLockBusy:
      "Pengirim lain memegang kunci atau pengiriman Python lama masih berjalan.",
    followupCap: "Batas harian tindak lanjut tercapai",
    hourlyCap: "Batas per jam kotak surat tercapai",
    mailboxUnavailable:
      "Kotak surat atau pemeriksaan daftar blokir tidak tersedia",
    deliveryUncertain:
      "Pengiriman belum pasti. Periksa catatan pengiriman sebelum melanjutkan.",
    ledgerUncertain: "Email diterima. Cocokkan catatan pengiriman.",
  },
  errors: {
    validation: {
      title: "Isian tidak valid",
      description: "Periksa kolom yang ditandai",
    },
    unauthorized: {
      title: "Belum masuk",
      description: "Masuk sebagai admin",
    },
    forbidden: {
      title: "Khusus admin",
      description: "Alat kemitraan memerlukan peran admin",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Entri tersebut tidak ada",
    },
    conflict: {
      title: "Konflik",
      description: "Entri sudah berubah. Muat ulang, lalu coba lagi.",
    },
    server: {
      title: "Gangguan server",
      description: "Gagal menyelesaikan permintaan",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Permintaan tidak sampai ke server",
    },
    unknown: {
      title: "Kesalahan tak dikenal",
      description: "Terjadi kegagalan tak terduga",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan terlebih dahulu",
    },
  },
  success: {
    title: "Selesai",
    description: "Tersimpan",
  },
};
