import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Jalankan perintah",
    titleShort: "Jalankan perintah",
    description:
      "Jalankan perintah shell pada mesin. Hanya mendukung jalur /ssh/. Terminal tetap aktif sehingga cwd dipertahankan antar-pemanggilan. Jika direktori mount bawaan sudah diatur, sesi baru dimulai di sana. Gunakan path /ssh/ lengkap dari cortex-list. Untuk melanjutkan sesi terminal, salin terminalId dari cortex-exec atau cortex-terminals. Jika terminalId dikosongkan, terminal bawaan akan digunakan.",
    dynamicTitle: "{{path}}: {{command}}",
    status: {
      loading: "Berjalan...",
      done: "Selesai",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Mesin",
        description:
          'Jalur mesin SSH harus dimulai dengan /ssh/. Gunakan cortex-list(path="/ssh") untuk melihat daftar mesin dan titik mount-nya.',
      },
      command: {
        label: "Perintah",
        description: "Perintah shell yang akan dijalankan",
        placeholder: "echo hello",
      },
      workingDir: {
        label: "Direktori kerja",
        description:
          "Gunakan cwd lain untuk perintah ini. Jika kosong, perintah memakai direktori terminal saat ini.",
        placeholder: "/home/user/project",
      },
      terminalId: {
        label: "ID terminal",
        description:
          "Pakai kembali sesi terminal tertentu. Jika kosong, gunakan terminal bawaan koneksi ini.",
      },
      timeoutMs: {
        label: "Batas waktu (ms)",
        description: "Batas waktu eksekusi. Bawaan 30000ms. Maksimal 300000ms.",
        placeholder: "30000",
      },
    },
    submitButton: {
      label: "Jalankan",
      loadingText: "Berjalan...",
    },
    response: {
      output: { content: "Keluaran" },
      exitCode: { title: "Kode keluar" },
      cwd: { content: "Direktori kerja" },
      terminalId: { content: "ID terminal" },
      backend: { title: "Backend" },
      truncated: { title: "Terpotong" },
    },
    errors: {
      validation: {
        title: "Masukan tidak valid",
        description: "Periksa jalur dan perintah",
      },
      network: { title: "Luring", description: "Server tidak bisa dihubungi" },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk terlebih dahulu",
      },
      forbidden: {
        title: "Tidak ada akses",
        description: "Tidak punya izin untuk mengakses mesin ini",
      },
      notFound: {
        title: "Mesin tidak ditemukan",
        description:
          "Tidak ada koneksi SSH atau instans jarak jauh pada jalur ini",
      },
      server: {
        title: "Eksekusi gagal",
        description: "Perintah gagal dijalankan",
      },
      unknown: { title: "Kesalahan", description: "Terjadi kesalahan" },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan atau buang perubahan terlebih dahulu",
      },
      conflict: {
        title: "Konflik sesi",
        description: "Sesi terminal sedang sibuk",
      },
    },
    success: {
      title: "Perintah selesai",
      description: "Perintah dijalankan",
    },
  },
  errors: {
    invalidWorkingDir: "Direktori kerja harus berupa jalur absolut tanpa '..'",
    commandTimedOut: "Perintah melebihi batas waktu",
    invalidPath: "Jalur harus dimulai dengan /ssh/",
    noConnection: "Tidak ada koneksi pada jalur ini",
    noConnectionHosted:
      "Tidak ada koneksi di jalur ini. Komputer tempat server ini berjalan ditutup di sini: hanya koneksi SSH tersimpan yang bisa dipakai.",
    localMachineClosed:
      "Instalasi ini tidak membuka komputer tempatnya berjalan, jadi tidak ada proses yang bekerja di folder proyek di sana. Operator bisa mengizinkannya dengan SSH_LOCAL_MACHINE=true.",
    connectionNotFound: "Koneksi tidak ditemukan",
    encryptionFailed: "Enkripsi gagal. JWT_SECRET_KEY mungkin tidak valid",
    connectTimeout: "Koneksi melebihi batas waktu",
    sshAuthFailed: "Autentikasi SSH gagal",
    sshConnectionFailed: "Koneksi SSH gagal",
    fingerprintMismatch:
      "Sidik jari host berubah. Ini bisa menandakan risiko keamanan. Hapus koneksi lalu tambahkan lagi.",
    terminalNotFound:
      "Tidak ada terminal terbuka dengan terminalId ini. Kosongkan terminalId untuk memakai terminal default, atau lihat yang terbuka dengan cortex-terminals.",
    projectOnly:
      "Proses ini bekerja di {{folder}} di komputer ini dan tetap di sana. Instance yang terhubung, mesin lain, tugas terjadwal, dan terminal dengan hak lebih besar tertutup baginya.",
    sandboxUnavailable:
      "Komputer ini tidak punya sandbox yang berfungsi (bubblewrap di Linux), jadi tidak ada perintah yang berjalan di folder proyek. Pasang bubblewrap, atau beri proses ini akses penuh.",
    remoteNotSupported:
      'cortex-exec tidak membuka shell di instance terhubung "{{instanceId}}" dari sini. Jalankan perintahnya di instance itu: execute-tool dengan instanceId "{{instanceId}}", toolName "cortex-exec", dan path yang ditampilkan cortex-list di sana di bawah /ssh.',
  },
  log: {
    execComplete: "Perintah dijalankan",
    openedLocal: "Terminal lokal dibuka",
    failedLocal: "Terminal lokal gagal dibuka",
    openedSsh: "Terminal SSH dibuka",
    failedFingerprint: "Sidik jari gagal disimpan",
    failedPty: "SSH PTY gagal dibuka",
    escalated: "Perintah yang berjalan lama dialihkan ke tugas latar belakang",
  },
  widget: {
    title: "Terminal",
    back: "Kembali",
    machineLabel: "Mesin",
    machinePlaceholder: "/ssh/local-machine",
    placeholder: "Ketik perintah...",
    runButton: "Jalankan",
    running: "Berjalan...",
    clearButton: "Bersihkan",
    ctrlEnterHint: "Tekan Ctrl+Enter untuk menjalankan",
    exitCodeLabel: "Kode keluar",
    backendLabel: "Backend",
    cwdLabel: "Direktori kerja",
    terminalLabel: "Terminal",
    truncatedWarning: "Keluaran terpotong",
    emptyOutput: "Tidak ada keluaran",
    outputLabel: "Keluaran tampil di sini",
    outputTitle: "Keluaran",
    historyTitle: "Riwayat",
    noHistory: "Belum ada perintah",
    manageConnections: "Koneksi",
    viewTerminals: "Daftar terminal",
    successStatus: "Berhasil",
    failedStatus: "Gagal",
    picker: {
      browse: "Jelajahi",
      cancel: "Batal",
      machinesTitle: "Pilih mesin",
      machines: "Mesin",
      loading: "Memuat...",
      noMachines: "Belum ada mesin yang dikonfigurasi",
      defaultBadge: "Bawaan",
      useDir: "Gunakan direktori ini",
      emptyDir: "Direktori kosong",
    },
  },
};
