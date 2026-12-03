import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  app: {
    title: "Penginstal unbottled.ai",
    name: "unbottled.ai",
    tagline: "dibangun dengan next-vibe",
  },
  rail: {
    steps: {
      welcome: "Selamat datang",
      folder: "Folder",
      tools: "Alat",
      source: "Unduh",
      configure: "Atur",
      launch: "Jalankan",
      finish: "Selesai",
    },
    language: "Bahasa",
    themeLight: "Mode terang",
    themeDark: "Mode gelap",
    version: "Versi {{version}}",
  },
  common: {
    back: "Kembali",
    continue: "Lanjutkan",
    retry: "Coba lagi",
    showDetails: "Tampilkan rincian",
    hideDetails: "Sembunyikan rincian",
    pending: "Menunggu",
    working: "Sedang diproses",
    done: "Selesai",
    failed: "Gagal",
    skipped: "Dilewati",
    copy: "Salin",
    copied: "Disalin",
    recommended: "Disarankan",
    whatNow: "Cara memperbaiki",
    noOutput: "Belum ada keluaran.",
  },
  welcome: {
    title: "Platform AI milik sendiri, langsung di komputer Anda.",
    subtitle:
      "Pasang unbottled.ai dalam beberapa klik, tanpa terminal atau kata sandi sistem.",
    points: {
      tools: {
        title: "Siapkan alat",
        body: "Penginstal memeriksa Git dan Bun, lalu memasang yang belum tersedia ke folder pengguna Anda.",
      },
      folder: {
        title: "Unduh unbottled.ai",
        body: "Pilih folder tujuan. Gunakan salinan standar atau salinan privat di akun GitHub Anda.",
      },
      run: {
        title: "Jalankan dan masuk",
        body: "Buat akun admin, hubungkan AI, lalu buka unbottled.ai di browser.",
      },
    },
    duration:
      "Butuh 5 sampai 15 menit, tergantung koneksi, dan sekitar 5 GB ruang kosong.",
    start: "Mulai penyiapan",
  },
  launcher: {
    resetDone: "Kata sandi baru disimpan. Gunakan untuk masuk.",
    resetSave: "Simpan dan mulai ulang",
    newPassword: "Kata sandi admin baru",
    resetPassword: "Atur ulang kata sandi admin",
    updateFailed:
      "Pembaruan gagal. Salinan ini memiliki perubahan lokal atau koneksi terputus.",
    updated: "Pembaruan selesai dan aplikasi berjalan.",
    update: "Perbarui",
    title: "unbottled.ai",
    subtitle: "Salinan Anda di komputer ini.",
    folder: "Folder",
    address: "Alamat",
    running: "Berjalan",
    stopped: "Tidak berjalan",
    start: "Jalankan unbottled.ai",
    starting: "Menjalankan unbottled.ai",
    open: "Buka unbottled.ai",
    stop: "Hentikan",
    failed: "unbottled.ai gagal dijalankan.",
    another: "Siapkan salinan lain",
  },
  folder: {
    useInside: "Gunakan folder baru di dalamnya",
    title: "Mau memasang unbottled.ai di mana?",
    subtitle:
      "Pilih folder baru atau kosong. Jika sudah ada folder unbottled.ai, penyiapan bisa dilanjutkan di sana tanpa menimpa file.",
    label: "Folder instalasi",
    browse: "Telusuri",
    pickerTitle: "Pilih folder unbottled.ai",
    status: {
      new: "Folder baru akan dibuat otomatis.",
      empty: "Folder kosong dan siap dipakai.",
      checkout:
        "unbottled.ai sudah ada di sini. Penyiapan dilanjutkan dengan salinan ini dan file Anda tetap utuh.",
      occupied:
        "Folder ini berisi file lain. Pilih folder kosong atau buat folder baru.",
      file: "Lokasi ini mengarah ke file. Pilih folder lain.",
      unwritable:
        "Lokasi ini tidak dapat ditulisi. Pilih folder di direktori beranda Anda.",
    },
  },
  tools: {
    title: "Menyiapkan alat",
    subtitle:
      "unbottled.ai memerlukan Git dan Bun. Alat yang belum tersedia dipasang ke folder pengguna tanpa izin admin.",
    git: {
      title: "git",
      body: "Mengunduh unbottled.ai dan pembaruannya.",
    },
    bun: {
      title: "Bun",
      body: "Runtime JavaScript yang menjalankan unbottled.ai dengan cepat.",
    },
    ready: "Kedua alat siap dipakai.",
  },
  source: {
    preparing: "Menyiapkan unduhan",
    subtitleRunning:
      "Unduhan berjalan otomatis. Anda bisa melanjutkan pekerjaan.",
    title: "Unduh unbottled.ai",
    subtitle:
      "Pilih jenis salinan. Salinan standar cocok untuk kebanyakan pengguna.",
    public: {
      title: "Salinan standar",
      body: "Unduh unbottled.ai dari GitHub. Ambil pembaruan kapan saja.",
    },
    private: {
      title: "Salinan privat di GitHub Anda",
      body: "Cocok jika Anda ingin mengubah kode. Perlu akun GitHub gratis dan tetap bisa menerima pembaruan.",
      noAccount: "Belum punya akun GitHub? Buat akun",
    },
    summary: {
      public: "Salinan standar dari GitHub",
      private: "Salinan privat di GitHub Anda: {{repo}}",
    },
    existing: "Menggunakan salinan unbottled.ai yang sudah ada di {{dir}}.",
    github: {
      checking: "Memeriksa status masuk GitHub",
      missing:
        "GitHub CLI belum terpasang. Penginstal akan mengunduhnya ke folder pengguna Anda.",
      install: "Unduh GitHub CLI",
      installing: "Mengunduh GitHub CLI",
      installFailed: "Gagal mengunduh GitHub CLI: {{error}}",
      signInTitle: "Masuk ke GitHub",
      signInBody:
        "Setujui penginstal ini di github.com. unbottled.ai tidak menyimpan data apa pun dari langkah ini.",
      signIn: "Masuk dengan GitHub",
      codeLabel: "Kode sekali pakai",
      openGithub: "Salin kode dan buka GitHub",
      waiting: "Menunggu persetujuan Anda di github.com",
      signInFailed: "Proses masuk GitHub belum selesai. Coba lagi.",
      signedIn: "Masuk sebagai {{user}}",
      repoName: "Nama repositori",
      repoHint: "Repositori privat akan dibuat di akun Anda.",
      repoInvalid:
        "Gunakan huruf, angka, titik, tanda hubung, atau garis bawah.",
      needSignIn: "Masuk ke GitHub terlebih dahulu.",
    },
    progress:
      "{{received}} dari sekitar {{total}} MB, {{speed}} MB/s, tersisa sekitar {{minutes}} menit",
    progressReceived: "{{received}} dari sekitar {{total}} MB",
    cancel: "Batal",
    cancelled:
      "Unduhan dibatalkan. File unduhan yang belum lengkap sudah dihapus.",
    start: "Unduh",
    startPrivate: "Unduh dan buat salinan privat",
    tasks: {
      clone: {
        title: "Unduh unbottled.ai",
        body: "Sekitar 1 GB.",
      },
      github: {
        title: "Buat salinan privat",
        body: "Buat repositori privat baru, lalu unggah kode.",
      },
      dependencies: {
        title: "Pasang paket",
        body: "Pustaka yang diperlukan untuk menjalankan unbottled.ai.",
      },
    },
    ready: "unbottled.ai sudah diunduh dan siap diatur.",
  },
  configure: {
    title: "Atur akun dan AI",
    subtitle:
      "Koneksi AI dan akun admin disimpan hanya di folder unbottled.ai Anda.",
    admin: {
      title: "Akun admin untuk salinan lokal",
      body: "Buat akun untuk masuk ke unbottled.ai di komputer ini. Akun lokal ini terpisah dari akun unbottled.ai Anda.",
      email: "Email",
      emailPlaceholder: "you@example.com",
      password: "Kata sandi",
      passwordPlaceholder: "Minimal 8 karakter",
      show: "Tampilkan kata sandi",
      hide: "Sembunyikan kata sandi",
      useAccountEmail: "Pakai email unbottled.ai saya",
    },
    ai: {
      title: "Koneksi AI",
      unbottled: {
        title: "Akun unbottled.ai",
        short: "Pakai kredit Anda untuk semua model",
        body: "Pakai akun unbottled.ai yang sudah Anda miliki, tanpa perlu mengelola kunci API.",
        email: "Email unbottled.ai",
        password: "Kata sandi unbottled.ai",
        signup: "Belum punya akun? Buat akun gratis",
      },
      keys: {
        title: "Kunci API sendiri",
        short: "Pakai kunci sendiri",
        body: "Tambahkan kunci dari penyedia yang didukung. Langkah ini opsional, dan satu kunci sudah cukup untuk mulai.",
        filled: "{{count}} ditambahkan",
      },
      later: {
        title: "Atur nanti",
        short: "Hubungkan di aplikasi",
        body: "Jalankan tanpa AI. Hubungkan penyedia di aplikasi kapan saja.",
      },
    },
    keep: {
      title: "Pertahankan pengaturan saat ini",
      body: "Folder ini sudah dikonfigurasi. Tetap gunakan akun admin dan kunci API yang sudah ada.",
    },
    checking: "Memeriksa data masuk unbottled.ai",
    errors: {
      email: "Masukkan alamat email yang valid.",
      password: "Gunakan minimal 8 karakter.",
      unbottled: "Masukkan email dan kata sandi unbottled.ai.",
      unbottledInvalid: "Email atau kata sandi unbottled.ai salah.",
      unbottledUnreachable:
        "unbottled.ai sedang tidak dapat dijangkau. Coba lagi atau lanjutkan dan hubungkan nanti di aplikasi.",
      keys: "Tambahkan minimal satu kunci atau pilih Atur nanti.",
    },
    submit: "Simpan dan jalankan",
  },
  launch: {
    title: "Menjalankan unbottled.ai",
    subtitle:
      "Saat pertama dijalankan, proses kompilasi memerlukan satu atau dua menit.",
    tasks: {
      config: {
        title: "Simpan pengaturan",
        body: "Tersimpan di folder unbottled.ai Anda.",
      },
      server: {
        title: "Jalankan unbottled.ai",
        body: "Hanya berjalan di komputer ini.",
      },
      account: {
        title: "Hubungkan unbottled.ai",
        body: "Hubungkan akun Anda ke salinan ini.",
      },
    },
    accountFailed:
      "Gagal menghubungkan akun unbottled.ai. Periksa email dan kata sandi, atau hubungkan nanti di aplikasi.",
    skipAccount: "Hubungkan nanti",
    ready: "unbottled.ai sudah berjalan.",
  },
  finish: {
    title: "unbottled.ai sudah berjalan",
    subtitle: "Buka aplikasi dan masuk dengan akun admin Anda.",
    address: "Alamat",
    folder: "Folder",
    adminLogin: "Akun admin",
    privateRepo: "Repositori privat",
    open: "Buka unbottled.ai",
    openFolder: "Buka folder",
    stop: "Hentikan unbottled.ai",
    stopped:
      "unbottled.ai sudah berhenti. Buka kembali penginstal ini untuk menjalankannya.",
    close: "Tutup penginstal",
    background:
      'unbottled.ai tetap berjalan setelah jendela ini ditutup. Aktifkan "Jalankan saat saya masuk" agar aplikasi berjalan lagi setelah komputer dimulai ulang.',
  },
  autostart: {
    title: "Jalankan saat saya masuk",
    body: "unbottled.ai berjalan di latar belakang setelah Anda masuk ke komputer.",
  },
  errors: {
    generic: "Terjadi kesalahan.",
    unexpected: "Kesalahan tak terduga: {{error}}",
  },
};
