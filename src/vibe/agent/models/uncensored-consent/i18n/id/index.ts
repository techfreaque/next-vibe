import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    consent: "Persetujuan",
  },

  get: {
    title: "Persetujuan untuk model tanpa sensor",
    titleShort: "Persetujuan akses tanpa sensor",
    description:
      "Lihat apakah akun atau tamu sudah mengonfirmasi berusia minimal 18 tahun dan menerima keluaran dari model tanpa sensor. Model tanpa sensor baru bisa digunakan setelah konfirmasi.",
    response: {
      underage: "Di bawah 18 tahun",
      consented: "Terkonfirmasi",
      consentedAt: "Tanggal konfirmasi",
      version: "Versi persetujuan",
    },
    success: {
      title: "Status persetujuan dimuat",
      description: "Status persetujuan model tanpa sensor saat ini",
    },
  },

  post: {
    title: "Aktifkan model tanpa sensor",
    titleShort: "Aktifkan akses tanpa sensor",
    description:
      "Konfirmasi sekali untuk memakai model tanpa sensor. Anda berusia minimal 18 tahun dan menerima bahwa model ini bisa menghasilkan konten yang menyinggung, palsu, berbahaya, melanggar hukum, atau bermuatan jahat. Anda sendiri yang harus mengonfirmasi. AI tidak boleh mewakili Anda.",
    fields: {
      confirm: {
        label: "Saya berusia 18+ dan setuju",
        description:
          "Pilih “true” jika kamu berusia 18 tahun atau lebih dan menyetujui ketentuannya. Jika usiamu di bawah 18 tahun, pilih “false”.",
      },
    },
    success: {
      title: "Model tanpa sensor aktif",
      description: "Konfirmasi tersimpan. Anda tidak perlu mengulanginya.",
    },
  },

  delete: {
    title: "Cabut persetujuan model tanpa sensor",
    titleShort: "Cabut persetujuan",
    description:
      "Cabut konfirmasi untuk model tanpa sensor. Model tetap terkunci sampai Anda mengonfirmasi kembali.",
    success: {
      title: "Persetujuan dicabut",
      description: "Model tanpa sensor terkunci kembali.",
    },
  },

  errors: {
    validation: {
      title: "Konfirmasi belum diberikan",
      description:
        "Untuk melanjutkan, konfirmasi bahwa Anda berusia 18+ dan menyetujui ketentuannya.",
    },
    unauthorized: {
      title: "Tindakan tidak diizinkan",
      description: "Anda tidak bisa mengubah persetujuan ini.",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Tindakan ini tidak tersedia di sini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Akun atau sesi tamu tidak ditemukan.",
    },
    server: {
      title: "Kesalahan server",
      description: "Pilihan gagal disimpan. Coba lagi.",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Server tidak bisa dihubungi. Periksa koneksi Anda.",
    },
    unknown: {
      title: "Kesalahan tidak dikenal",
      description: "Terjadi kesalahan. Coba lagi.",
    },
    conflict: {
      title: "Konflik",
      description: "Persetujuan Anda berubah di tab lain. Muat ulang halaman.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Konfirmasi atau batalkan terlebih dahulu.",
    },
    noIdentity:
      "Akun atau sesi tamu tidak ditemukan. Muat ulang halaman, lalu coba lagi.",
    saveFailed: "Pilihan gagal disimpan. Coba lagi.",
  },

  gate: {
    required:
      "{{model}} adalah model tanpa sensor. Konfirmasi sekali bahwa Anda berusia 18+ dan menerima bahwa model tanpa sensor bisa menghasilkan konten yang menyinggung, palsu, berbahaya, melanggar hukum, atau bermuatan jahat. Anda sendiri yang harus mengonfirmasi di chat atau menjalankan: vibe uncensored-consent-agree --confirm=true",
    apiRequired:
      "{{model}} adalah model tanpa sensor. Akun ini belum mengonfirmasi bahwa penggunanya berusia 18+ dan menerima keluaran tanpa sensor. Centang pilihan model tanpa sensor sekali di halaman kunci API, lalu coba lagi.",
  },

  dialog: {
    eyebrow: "Model tanpa sensor",
    title: "Khusus dewasa. Tanpa sensor.",
    stance:
      "Anda sendiri yang berhak memilih apa yang ingin dibaca. Kami cukup meminta persetujuan sekali dan membiarkan jawaban tetap tanpa sensor.",
    modelLine: "Chat ini menggunakan {{model}}.",
    pointAge: "Saya berusia minimal 18 tahun.",
    pointContent:
      "Model tanpa sensor bisa menghasilkan konten yang menyinggung, palsu, berbahaya, melanggar hukum, atau bermuatan jahat.",
    pointNoFilter:
      "Model memberi jawaban tanpa sensor, dan kami juga tidak menyensornya.",
    pointResponsible:
      "Saya bertanggung jawab atas cara saya menggunakan jawabannya.",
    agree: "Saya berusia 18+ dan setuju",
    agreeing: "Menyimpan…",
    underage: "Usia saya di bawah 18 tahun",
    pickAnother: "Pilih model lain",
    close: "Tutup",
    footnote:
      "Cukup konfirmasi sekali. Persetujuan bisa dicabut kapan saja di pengaturan.",
    saveFailed: "Gagal menyimpan. Coba lagi.",
  },

  widget: {
    title: "Model tanpa sensor",
    statusOn: "Aktif",
    statusOff: "Terkunci",
    since: "Dikonfirmasi pada {{date}}",
    onBody:
      "Anda sudah mengonfirmasi bahwa Anda berusia 18+ dan menerima keluaran tanpa sensor. Model tanpa sensor menjawab tanpa menolak permintaan.",
    offBody:
      "Model tanpa sensor tetap terkunci sampai Anda mengonfirmasi bahwa Anda berusia 18+ dan menerima keluaran tanpa sensor.",
    underageBody:
      "Model tanpa sensor tetap terkunci karena kamu menyatakan usiamu di bawah 18 tahun.",
    outdatedBody:
      "Teks persetujuan sudah berubah sejak Anda mengonfirmasi. Konfirmasi ulang untuk tetap menggunakan model tanpa sensor.",
    withdraw: "Cabut persetujuan",
    withdrawing: "Mencabut persetujuan…",
    unlock: "Aktifkan model tanpa sensor",
    guestNote:
      "Persetujuan tersimpan di browser ini. Saat Anda membuat akun, persetujuan ikut dipindahkan ke akun.",
    loading: "Memuat persetujuan…",
    back: "Kembali",
    menuLabel: "Model tanpa sensor",
    menuOn: "Aktif",
    menuOff: "Nonaktif",
  },
};
