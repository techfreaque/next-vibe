import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Siapkan {{appName}}",
    description:
      "Siapkan instans yang Anda kelola sendiri. Buat akun admin, hubungkan penyedia AI, lalu atur email, pembayaran, atau penyimpanan file bila perlu.",
  },
  stepOf: "Langkah {{current}} dari {{total}}",
  back: "Kembali",
  continue: "Lanjut",
  getKey: "Dapatkan kunci",
  restart: {
    title: "Menerapkan pengaturan",
    reload: "Muat ulang halaman",
  },
  welcome: {
    title: "Instans Anda sudah berjalan",
    inProgress:
      "Penyiapan instans ini sudah dimulai. Masuk sebagai admin untuk menyelesaikannya.",
    start: "Mulai penyiapan",
    signIn: "Masuk sebagai admin",
  },
  readOnly: {
    title: "Pengaturan di sini hanya bisa dilihat",
    body: "Instans ini memuat pengaturan dari lingkungan deployment. Ubah pengaturan di sana, lalu mulai ulang instans.",
  },
  admin: {
    title: "Buat akun admin",
    shippedPassword:
      "Instalasi ini masih memakai kata sandi bawaan. Siapa pun bisa menemukannya, jadi kata sandi itu tidak berlaku lagi. Buat kata sandi sendiri, lalu lanjutkan. Data Anda tetap ada.",
    body: "Akun ini mengelola seluruh instalasi. Pilih email dan kata sandi Anda sendiri.",
    code: "Kode sekali pakai",
    codeHint:
      "Kode ada di log server bersama tautan ke halaman ini. Kode berganti setiap kali server dimulai.",
    email: "Email",
    password: "Kata sandi",
    confirm: "Ulangi kata sandi",
    save: "Simpan dan lanjut",
    saving: "Membuat akun",
    created: "Akun admin dibuat",
    log: "Instalasi ini belum ada pemiliknya. Kode sekali pakai: {{code}} Buat akun admin di sini: {{url}}",
    errors: {
      code: "Kode salah. Salin dari log server.",
      newCode:
        "Terlalu banyak percobaan. Log server sekarang menampilkan kode baru.",
      emailTaken: "Email ini dipakai akun lain. Gunakan email yang berbeda.",
      closed: "Instalasi ini sudah punya admin. Silakan masuk.",
      failed: "Akun gagal dibuat. Penyebabnya ada di log server.",
      email: "Masukkan alamat email yang valid.",
      passwordShort: "Gunakan minimal 8 karakter.",
      passwordDefault:
        "Buat kata sandi sendiri untuk mengganti kata sandi bawaan.",
      mismatch: "Kedua kata sandi tidak sama.",
    },
  },
  ai: {
    title: "Siapa yang menjawab di chat?",
    body: "Chat butuh model yang menjawab. Satu cara sudah cukup, cara lain bisa ditambah kapan saja.",
    question: "Pilih satu cara",
    another: "Tambah cara lain",
    connected: "Terhubung: {{names}}",
    problem: "Tidak menjawab: {{names}}. Periksa kunci dan saldonya di sana.",
    provider: "Penyedia yang mana?",
    later: "Nanti saja",
    account: {
      title: "Akun unbottled.ai",
      hint: "Sekali masuk, semua model, dibayar dengan kredit akun itu.",
    },
    key: {
      title: "Kunci Anda sendiri dari penyedia",
      hint: "Anda membayar langsung ke penyedia.",
    },
    server: {
      title: "Server AI Anda sendiri",
      hint: "Model berjalan di perangkat Anda. Tidak ada yang keluar dari jaringan Anda.",
    },
    all: {
      title: "Tampilkan semua cara",
      hint: "Kunci untuk gambar, suara, dan pencarian web, langganan, dan instans lain.",
    },
  },
  mail: {
    title: "Kotak surat mana yang mengirim email?",
    body: "Tanpa itu, tidak ada yang menerima kata sandi baru atau faktur lewat email. Ini bisa dilakukan nanti.",
  },
  extras: {
    skipFinish: "Lewati dan selesaikan",
    finish: "Selesaikan penyiapan",
    errors: {
      s3Incomplete:
        "Penyimpanan S3 memerlukan endpoint, wilayah, bucket, dan kedua kunci.",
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
