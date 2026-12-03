import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Instal {{appName}}",
    description:
      "Pantau progres instalasi lokal, periksa apakah alat yang diperlukan sudah siap, dan hubungkan repositori GitHub privat jika diperlukan.",
  },
  enums: {
    stepStatus: {
      done: "Siap",
      inProgress: "Berjalan",
      pending: "Menunggu",
      skipped: "Dilewati",
      error: "Perlu perhatian",
    },
    action: {
      refresh: "Periksa status lagi",
      githubAuthStart: "Masuk dengan GitHub",
      githubAuthCheck: "Periksa status masuk GitHub",
      githubCreatePrivateRepo: "Buat repositori privat",
      githubSkip: "Lewati pengaturan GitHub",
      githubReset: "Atur GitHub",
    },
    checkoutMode: {
      cloned: "Klon baru",
      existing: "Salinan yang ada dipertahankan",
      unknown: "Salinan lokal",
    },
  },
  get: {
    title: "Status penginstal",
    titleShort: "Penginstal",
    description:
      "Lihat progres instalasi, kondisi salinan kode lokal, dan pengaturan repositori GitHub opsional.",
    tags: {
      installer: "Penginstal",
    },
    success: {
      title: "Status dimuat",
      description: "Status instalasi lokal berhasil dimuat.",
    },
    response: {
      installDir: { title: "Folder instalasi" },
      os: { title: "Sistem operasi" },
      arch: { title: "Arsitektur" },
      checkoutMode: { title: "Mode salinan kode" },
      branch: { title: "Branch Git" },
      originUrl: { title: "Remote origin" },
      upstreamUrl: { title: "Remote upstream" },
      port: { title: "Port lokal" },
      stateFilePath: { title: "File status" },
      updatedAt: { title: "Pembaruan terakhir" },
      lastError: { title: "Kesalahan terakhir" },
      steps: { title: "Langkah instalasi" },
      github: { title: "Status GitHub" },
      setup: { title: "Status penyiapan" },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Permintaan status penginstal tidak valid.",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Perlu autentikasi.",
      },
      forbidden: {
        title: "Hanya untuk instalasi lokal",
        description:
          "Penginstal hanya tersedia saat instans lokal pertama kali dijalankan.",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Status penginstal tidak ditemukan.",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Permintaan jaringan gagal.",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal membaca status penginstal lokal.",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga.",
      },
      unsavedChanges: {
        title: "Konflik",
        description: "Status berubah saat dibaca.",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik pada status penginstal.",
      },
    },
  },
  post: {
    title: "Jalankan tindakan penginstal",
    titleShort: "Tindakan penginstal",
    description:
      "Ulangi pemeriksaan lokal atau kelola pengaturan repositori privat GitHub.",
    tags: {
      installer: "Penginstal",
    },
    request: {
      action: {
        label: "Tindakan",
        description: "Tindakan penginstal yang akan dijalankan.",
      },
      repoName: {
        label: "Nama repositori privat",
        description: "Nama repositori di akun GitHub Anda.",
        placeholder: "next-vibe-private",
      },
    },
    response: {
      actionMessage: { title: "Hasil tindakan" },
    },
    success: {
      title: "Tindakan selesai",
      description: "Tindakan penginstal selesai.",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Tindakan atau nama repositori tidak valid.",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Perlu autentikasi.",
      },
      forbidden: {
        title: "Hanya untuk instalasi lokal",
        description:
          "Tindakan penginstal hanya tersedia saat instans lokal pertama kali dijalankan.",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Alat lokal yang diperlukan tidak ditemukan.",
      },
      network: {
        title: "Gangguan jaringan",
        description:
          "Gagal terhubung ke GitHub. Periksa koneksi, lalu coba lagi.",
      },
      server: {
        title: "Kesalahan server",
        description: "Tindakan penginstal gagal.",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga.",
      },
      unsavedChanges: {
        title: "Konflik",
        description: "Status berubah saat tindakan dijalankan.",
      },
      conflict: {
        title: "Repositori sudah ada",
        description: "Terjadi konflik pada repositori GitHub.",
      },
    },
  },
  errors: {
    localOnly:
      "Penginstal hanya tersedia saat instans lokal pertama kali dijalankan.",
    invalidRepoName:
      "Gunakan huruf, angka, titik, tanda hubung, atau garis bawah (maksimal 100 karakter).",
    ghNotInstalled:
      "GitHub CLI (gh) belum terpasang di komputer ini. Ikuti langkah manual di bawah atau lewati.",
    ghAuthStartFailed:
      "Gagal memulai proses masuk GitHub lewat kode perangkat. Jalankan 'gh auth login --web' di terminal atau ikuti langkah manual.",
    ghNotSignedIn: "Masuk ke GitHub terlebih dahulu, lalu coba lagi.",
    ghCreateFailed:
      "Gagal membuat repositori privat GitHub atau mengirim kode ke sana. Periksa izin di GitHub, lalu coba lagi.",
  },
  actions: {
    refreshed: "Pemeriksaan lingkungan diperbarui.",
    githubAuthPending:
      "Masukkan kode sekali pakai di GitHub, lalu klik Periksa status masuk GitHub.",
    githubAuthReady: "Sudah masuk ke GitHub sebagai {{username}}.",
    githubAuthWaiting: "Menunggu proses masuk GitHub selesai di browser.",
    githubRepoCreated: "Repositori privat terhubung dan kode sudah dikirim.",
    githubSkipped:
      "Pengaturan GitHub dilewati. Anda bisa menghubungkan repositori nanti.",
    githubReset: "Pengaturan GitHub dibuka kembali.",
  },
  widget: {
    progressOf: "{{done}} dari {{total}} langkah siap",
    title: "Instalasi lokal sudah siap.",
    titleIncomplete: "Selesaikan instalasi lokal",
    subtitle:
      "next-vibe sudah terpasang dan berjalan di komputer ini. Jika perlu, hubungkan repositori privat GitHub, lalu lanjutkan ke panduan penyiapan.",
    subtitleIncomplete:
      "Periksa langkah di bawah dan perbaiki bagian yang ditandai, lalu lanjutkan ke panduan penyiapan.",
    checkoutLabel: "Folder",
    stateFileLabel: "File status",
    recheck: "Periksa lagi",
    rechecking: "Memeriksa...",
    copy: "Salin",
    copied: "Disalin",
    steps: {
      git: {
        title: "Git",
        missingDetail: "Git tidak ditemukan di PATH.",
        missingRecovery:
          "Pasang Git, buka terminal baru, lalu jalankan ulang penginstal.",
      },
      bun: {
        title: "Runtime Bun",
        missingDetail: "Bun tidak ditemukan di PATH.",
        missingRecovery:
          "Pasang Bun dari https://bun.sh, lalu jalankan ulang penginstal.",
      },
      clone: {
        title: "Salinan kode next-vibe",
        clonedDetail: "Diklon ke {{dir}}",
        existingDetail: "Salinan lokal di {{dir}} dipertahankan",
        unknownDetail: "Berjalan dari {{dir}}",
      },
      dependencies: {
        title: "Dependensi dan CLI",
        readyDetail: "Paket sudah terpasang dan vibe CLI siap dipakai.",
        missingDetail: "Isi node_modules belum lengkap.",
        missingRecovery: "Jalankan 'bun install' di folder salinan kode.",
      },
      github: {
        title: "Repositori privat GitHub",
        optionalTag: "Opsional",
        connectedDetail: "Remote origin mengarah ke {{url}}",
        skippedDetail:
          "Dilewati untuk saat ini. Pembaruan tetap diambil dari next-vibe.",
        pendingDetail: "Opsional. Simpan salinan privat sendiri di GitHub.",
      },
      server: {
        title: "Server lokal",
        readyDetail: "Mendengarkan di http://localhost:{{port}}",
      },
    },
    githubCard: {
      title: "Repositori privat GitHub",
      badge: "Opsional",
      body: "Buat repositori privat agar kode dan perubahan Anda tetap privat di GitHub. Repositori next-vibe tetap terhubung sebagai sumber pembaruan.",
      connectedTitle: "Repositori privat terhubung",
      connectedOpen: "Buka di GitHub",
      skippedNotice:
        "Pengaturan GitHub dilewati. Hubungkan repositori privat kapan saja.",
      reopenButton: "Atur GitHub",
      skipButton: "Lewati dulu",
      signedInAs: "Sudah masuk ke GitHub sebagai {{username}}",
      repoNameLabel: "Nama repositori privat",
      repoNameHelp:
        "Repositori privat dibuat di akun GitHub Anda. next-vibe tetap terhubung sebagai upstream.",
      createButton: "Buat repositori privat",
      creatingButton: "Membuat repositori dan mengirim kode...",
      signInButton: "Masuk dengan GitHub",
      startingSignIn: "Memulai proses masuk...",
      deviceTitle: "Setujui proses masuk di GitHub",
      deviceBody:
        "Salin kode sekali pakai di bawah, buka halaman verifikasi perangkat GitHub, lalu setujui akses. Halaman ini tidak menyimpan token.",
      deviceOpenLink: "Buka halaman verifikasi perangkat GitHub",
      deviceCheckButton: "Sudah masuk, periksa lagi",
      manualTitle: "Penyiapan manual (tanpa GitHub CLI)",
      manualBody:
        "GitHub CLI (gh) belum terpasang. Buat repositori privat kosong di GitHub, lalu jalankan tiga perintah ini di folder salinan kode.",
      manualNewRepoLink: "Buat repositori privat di GitHub",
      manualShowCommands: "Tampilkan perintah Git",
      manualHideCommands: "Sembunyikan perintah Git",
    },
    handover: {
      continueToSetup: "Lanjut ke panduan penyiapan",
      openApp: "Buka aplikasi",
      hint: "Selanjutnya, buat akun admin dan hubungkan akun unbottled.ai atau kunci API.",
      completeHint: "Penyiapan awal instans ini sudah selesai.",
    },
  },
};
