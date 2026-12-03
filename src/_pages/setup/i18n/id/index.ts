import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Siapkan {{appName}}",
    description:
      "Siapkan instans yang Anda kelola sendiri. Buat akun admin, hubungkan penyedia AI, lalu atur email, pembayaran, atau penyimpanan file bila perlu.",
  },
  stepOf: "Langkah {{current}} dari {{total}}",
  steps: {
    admin: "Akun admin",
    ai: "Hubungkan AI",
    extras: "Opsi tambahan",
    done: "Selesai",
  },
  back: "Kembali",
  continue: "Lanjut",
  getKey: "Dapatkan kunci",
  secretSaved:
    "Sudah tersimpan. Kosongkan kolom ini untuk memakai nilai yang sama.",
  errors: {
    saveFailed:
      "Gagal menyimpan. Periksa terminal yang menjalankan vibe dev, lalu coba lagi.",
  },
  restart: {
    title: "Menerapkan pengaturan",
    body: "Instans akan dimulai ulang untuk memuat pengaturan. Halaman ini akan dimuat ulang otomatis dalam beberapa detik.",
    slow: "Lebih lama dari biasanya?",
    reload: "Muat ulang halaman",
    manualTitle: "Tersimpan",
    manualBody:
      "Mulai ulang server untuk menerapkan pengaturan baru. Sambil menunggu, Anda tetap bisa lanjut.",
    continue: "Lanjut",
  },
  welcome: {
    title: "Instans Anda sudah berjalan",
    body: "Amankan instans dengan akun admin sendiri, lalu hubungkan AI untuk mulai chat. Cukup dua menit.",
    inProgress:
      "Penyiapan instans ini sudah dimulai. Masuk sebagai admin untuk menyelesaikannya.",
    failed:
      "Akun admin bawaan gagal digunakan. Jika sudah menggantinya, masuk dengan akun Anda sendiri.",
    start: "Mulai penyiapan",
    starting: "Memulai",
    signIn: "Masuk sebagai admin",
  },
  readOnly: {
    title: "Pengaturan di sini hanya bisa dilihat",
    body: "Instans ini memuat pengaturan dari lingkungan deployment. Ubah pengaturan di sana, lalu mulai ulang instans.",
  },
  admin: {
    title: "Buat akun admin",
    body: "Akun ini menggantikan akun admin bawaan. Gunakan untuk masuk di sini dan di CLI vibe.",
    email: "Email",
    emailHelp:
      "Alamat ini dipakai untuk masuk. Kami tidak mengirim email ke alamat ini.",
    emailPlaceholder: "you@example.com",
    password: "Kata sandi",
    passwordHelp:
      "Minimal 8 karakter. Kata sandi disimpan dalam bentuk terenkripsi di mesin ini.",
    confirm: "Ulangi kata sandi",
    save: "Simpan dan lanjut",
    errors: {
      email: "Masukkan alamat email yang valid.",
      passwordShort: "Gunakan minimal 8 karakter.",
      passwordDefault:
        "Buat kata sandi sendiri untuk mengganti kata sandi bawaan.",
      mismatch: "Kedua kata sandi tidak sama.",
    },
  },
  ai: {
    title: "Hubungkan AI",
    body: "Pilih penyedia model. Satu sudah cukup. Anda bisa menambah penyedia kapan saja.",
    byo: "Atau gunakan kunci sendiri",
    keyLabel: "Kunci API {{name}}",
    skip: "Lewati dulu",
    unbottled: {
      title: "Akun unbottled.ai Anda",
      recommended: "Disarankan",
      body: "Sekali masuk, semua model unbottled.ai bisa langsung dipakai, dari model populer dan terbuka hingga model tanpa sensor. Pemakaian dibayar dengan kredit unbottled.ai. Anda tidak perlu mengurus kunci penyedia.",
      email: "Email unbottled.ai",
      password: "Kata sandi unbottled.ai",
      advanced: "Lanjutan",
      serverUrl: "URL server",
      serverUrlHelp:
        "Ubah URL ini hanya jika ingin menghubungkan instans next-vibe lain.",
      failed: "Gagal masuk. Periksa email dan kata sandi.",
      connect: "Hubungkan akun",
      connecting: "Menghubungkan",
      connected: "Terhubung ke {{url}}",
      unhealthy: "Koneksi tersimpan, tetapi server sedang tidak merespons.",
      disconnect: "Putuskan koneksi",
      noAccount: "Belum punya akun?",
      createAccount: "Buat akun",
    },
    claude: {
      title: "Claude Code",
      detectedBadge: "Terdeteksi",
      missingBadge: "Belum terpasang",
      detected:
        "Claude Code tersedia di mesin ini. Model Claude memakai langganan Claude Anda. Tidak ada kolom yang perlu diisi.",
      missing:
        "Pasang CLI claude dan masuk untuk memakai langganan Claude Anda. Setelah itu, mulai ulang vibe dev.",
    },
  },
  fields: {
    smtpHost: {
      label: "Server SMTP",
      help: "Server email Anda, misalnya smtp.example.com.",
    },
    smtpPort: { label: "Port", help: "Biasanya 587, atau 465 dengan TLS." },
    smtpSecure: {
      label: "Gunakan TLS",
      help: "Aktifkan untuk port 465.",
    },
    smtpUser: {
      label: "Nama pengguna",
      help: "Biasanya alamat email lengkap Anda.",
    },
    smtpPass: {
      label: "Kata sandi",
      help: "Gmail dan kebanyakan penyedia besar meminta kata sandi aplikasi untuk kolom ini.",
    },
    smtpFromEmail: {
      label: "Alamat pengirim",
      help: "Email akan dikirim dari alamat ini.",
    },
    smtpFromName: {
      label: "Nama pengirim",
      help: "Nama ini tampil sebagai pengirim. Anda bisa memakai nama instans.",
    },
    stripeSecret: {
      label: "Kunci rahasia",
      help: "Awalannya sk_. Kunci uji juga bisa dipakai.",
    },
    stripePublishable: {
      label: "Kunci publik",
      help: "Awalannya pk_.",
    },
    stripeWebhook: {
      label: "Kunci rahasia penandatanganan webhook",
      help: "Awalannya whsec_. Kunci ini memverifikasi notifikasi pembayaran yang masuk ke instans Anda.",
    },
    storageType: {
      label: "Lokasi penyimpanan file",
      help: "Untuk unggahan, gambar, dan audio dari chat.",
      optionFilesystem: "Mesin ini",
      optionS3: "Penyimpanan yang kompatibel dengan S3",
    },
    s3Endpoint: {
      label: "URL endpoint",
      help: "Endpoint S3 penyedia Anda, misalnya https://s3.amazonaws.com.",
    },
    s3Region: {
      label: "Wilayah",
      help: "Misalnya us-east-1. Sebagian penyedia menerima nilai auto.",
    },
    s3Bucket: { label: "Bucket", help: "Gunakan bucket yang sudah dibuat." },
    s3AccessKey: {
      label: "ID kunci akses",
      help: "Ambil ID dari halaman kunci akses penyedia penyimpanan.",
    },
    s3SecretKey: {
      label: "Kunci akses rahasia",
      help: "Kunci ini hanya ditampilkan sekali saat dibuat.",
    },
    s3PublicUrl: {
      label: "URL publik",
      help: "Opsional. Pakai alamat CDN atau bucket publik untuk tautan file.",
    },
  },
  extras: {
    title: "Pengaturan opsional",
    body: "Anda bisa mulai chat tanpa mengisi bagian ini. Lewati dulu dan kembali saat diperlukan.",
    configured: "Sudah diatur",
    finish: "Selesaikan penyiapan",
    skipFinish: "Lewati dan selesaikan",
    errors: {
      s3Incomplete:
        "Penyimpanan S3 memerlukan endpoint, wilayah, bucket, dan kedua kunci.",
    },
    sections: {
      email: {
        title: "Email",
        body: "Kirim konfirmasi pendaftaran dan tautan reset kata sandi melalui server SMTP Anda.",
      },
      payments: {
        title: "Pembayaran",
        body: "Jual kredit dan langganan lewat Stripe.",
      },
      storage: {
        title: "Penyimpanan file",
        body: "File chat disimpan di mesin ini, kecuali Anda memilih S3.",
      },
    },
  },
  done: {
    title: "Semua siap",
    body: "Instans sudah siap dan bisa Anda kelola sendiri.",
    admin: "Akun admin: {{email}}",
    aiUnbottled: "AI: akun unbottled.ai Anda",
    aiKeys: "AI: kunci penyedia Anda sendiri",
    aiClaude: "AI: Claude Code di mesin ini",
    aiNone:
      "Belum ada AI yang terhubung. Untuk mulai chat, tambahkan satu penyedia kapan saja lewat pengaturan admin.",
    start: "Mulai chat",
    later: "Semua pengaturan ini bisa diubah nanti lewat pengaturan admin.",
  },
};
