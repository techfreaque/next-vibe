import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  setup: {
    install: {
      post: {
        title: "Instal",
        description: "Endpoint untuk instalasi",
        form: {
          title: "Konfigurasi instalasi",
          description: "Atur parameter instalasi",
        },
        response: {
          title: "Respons",
          description: "Data respons instalasi",
        },
        errors: {
          unauthorized: {
            title: "Tidak memiliki izin",
            description: "Perlu autentikasi",
          },
          validation: {
            title: "Kesalahan validasi",
            description: "Parameter permintaan tidak valid",
          },
          server: {
            title: "Kesalahan server",
            description: "Terjadi kesalahan internal pada server",
          },
          unknown: {
            title: "Kesalahan tidak diketahui",
            description: "Terjadi kesalahan yang tidak diketahui",
          },
          network: {
            title: "Gangguan jaringan",
            description: "Terjadi gangguan jaringan",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Akses dilarang",
          },
          notFound: {
            title: "Tidak ditemukan",
            description: "Sumber daya tidak ditemukan",
          },
          conflict: {
            title: "Konflik",
            description: "Terjadi konflik data",
          },
        },
        success: {
          title: "Berhasil",
          description: "Operasi berhasil diselesaikan",
        },
      },
    },
    status: {
      post: {
        title: "Status instalasi CLI",
        description: "Periksa status instalasi Vibe CLI saat ini",
        form: {
          title: "Konfigurasi pemeriksaan status",
          description: "Atur parameter pemeriksaan status",
        },
        response: {
          title: "Status instalasi",
          description: "Detail instalasi CLI saat ini",
          fields: {
            success: "Status operasi",
            installed: "Terpasang",
            version: "Versi CLI",
            path: "Lokasi instalasi",
            message: "Pesan status",
          },
        },
        errors: {
          unauthorized: {
            title: "Tidak memiliki izin",
            description: "Perlu autentikasi",
          },
          validation: {
            title: "Kesalahan validasi",
            description: "Parameter permintaan tidak valid",
          },
          server: {
            title: "Kesalahan server",
            description: "Terjadi kesalahan internal pada server",
          },
          unknown: {
            title: "Kesalahan tidak diketahui",
            description: "Terjadi kesalahan yang tidak diketahui",
          },
          network: {
            title: "Gangguan jaringan",
            description: "Terjadi gangguan jaringan",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Akses dilarang",
          },
          notFound: {
            title: "Tidak ditemukan",
            description: "Sumber daya tidak ditemukan",
          },
          conflict: {
            title: "Konflik",
            description: "Terjadi konflik data",
          },
        },
        success: {
          title: "Berhasil",
          description: "Operasi berhasil diselesaikan",
        },
      },
    },
    uninstall: {
      post: {
        title: "Copot instalasi",
        description: "Endpoint untuk mencopot instalasi",
        form: {
          title: "Konfigurasi pencopotan instalasi",
          description: "Atur parameter pencopotan instalasi",
        },
        response: {
          title: "Respons",
          description: "Data respons pencopotan instalasi",
        },
        errors: {
          unauthorized: {
            title: "Tidak memiliki izin",
            description: "Perlu autentikasi",
          },
          validation: {
            title: "Kesalahan validasi",
            description: "Parameter permintaan tidak valid",
          },
          server: {
            title: "Kesalahan server",
            description: "Terjadi kesalahan internal pada server",
          },
          unknown: {
            title: "Kesalahan tidak diketahui",
            description: "Terjadi kesalahan yang tidak diketahui",
          },
          network: {
            title: "Gangguan jaringan",
            description: "Terjadi gangguan jaringan",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Akses dilarang",
          },
          notFound: {
            title: "Tidak ditemukan",
            description: "Sumber daya tidak ditemukan",
          },
          conflict: {
            title: "Konflik",
            description: "Terjadi konflik data",
          },
        },
        success: {
          title: "Berhasil",
          description: "Operasi berhasil diselesaikan",
        },
      },
    },
    update: {
      post: {
        title: "Perbarui",
        description: "Endpoint untuk pembaruan",
        form: {
          title: "Konfigurasi pembaruan",
          description: "Atur parameter pembaruan",
        },
        response: {
          title: "Respons",
          description: "Data respons pembaruan",
        },
        errors: {
          unauthorized: {
            title: "Tidak memiliki izin",
            description: "Perlu autentikasi",
          },
          validation: {
            title: "Kesalahan validasi",
            description: "Parameter permintaan tidak valid",
          },
          server: {
            title: "Kesalahan server",
            description: "Terjadi kesalahan internal pada server",
          },
          unknown: {
            title: "Kesalahan tidak diketahui",
            description: "Terjadi kesalahan yang tidak diketahui",
          },
          network: {
            title: "Gangguan jaringan",
            description: "Terjadi gangguan jaringan",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Akses dilarang",
          },
          notFound: {
            title: "Tidak ditemukan",
            description: "Sumber daya tidak ditemukan",
          },
          conflict: {
            title: "Konflik",
            description: "Terjadi konflik data",
          },
        },
        success: {
          title: "Berhasil",
          description: "Operasi berhasil diselesaikan",
        },
      },
    },
  },
  request: "Permintaan",
  response: {
    success: "Respons",
    error: "Kesalahan",
  },
  auth: {
    errors: {
      userNotFound:
        "Pengguna CLI {{email}} tidak ditemukan. Jalankan instans yang sudah dikonfigurasi untuk menyiapkan basis datanya.",
      databaseError:
        "Terjadi kesalahan basis data saat mengambil pengguna CLI: {{error}}",
      authNotAvailable: "Autentikasi tidak tersedia",
    },
  },
  vibe: {
    noFields: "Tidak ada kolom untuk ditampilkan",
    startingUp: "Memulai Vibe CLI…",
    executeCommand: "Menjalankan perintah",
    executing: "Menjalankan",
    listCommands: "Tampilkan semua perintah yang tersedia",
    output: "Format keluaran",
    utils: {
      debug: {
        executionSummary:
          "Eksekusi: {{executionSeconds}} dtk | Overhead: {{overheadSeconds}} dtk | Total: {{totalSeconds}} dtk",
      },
    },
    confirmation: {
      prompt:
        "{{toolName}} meminta konfirmasi sebelum berjalan di {{instanceId}}. Jalankan sekarang? [y/N] ",
    },
    help: {
      title: "Bantuan Vibe CLI",
      description: "Vibe CLI untuk menjalankan endpoint API",
      usage: "Cara pakai: vibe <command> [options]",
      commands: "Perintah yang tersedia",
      options: "Opsi",
      examples: "Contoh",
      locale: "Tentukan bahasa dan wilayah (en-GLOBAL, de-DE, pl-PL)",
      verbose: "Tampilkan keluaran terperinci",
      target:
        "Target eksekusi: dev (bawaan) atau local (basis data pratinjau dengan --hermes)",
      thea: "Singkatan dari --remote yang menargetkan instans 'thea'",
      remote:
        "Jalankan di instans jarak jauh berdasarkan ID (bawaan: thea). Koneksi dicari di basis data yang aktif.",
      site: "Kerjakan situs lain (folder di src/_pages), berdampingan dengan situs di .env",
      interactive: "Masuk ke mode interaktif",
      yes: "Setujui tool yang meminta konfirmasi. Wajib untuk tool itu di instance remote jika terminal tidak bisa bertanya",
    },
    errors: {
      routeNotFound: "Alat tidak ditemukan: {{toolName}}",
      executionFailed: "Eksekusi gagal",
      executionFailedDetail: "Eksekusi gagal: {{error}}",
      unreadableData:
        "--data kosong atau bukan objek JSON. Belum ada yang dikirim. Periksa perintah yang membuat nilainya.",
      unknownArgs:
        "Opsi tidak dikenal: {{args}}. Belum ada yang dikirim. Nama kolom ada di bantuan alat.",
      confirmationRequired:
        "{{toolName}} butuh konfirmasi Anda sebelum berjalan di {{instanceId}}. Belum ada yang dikirim. Jalankan ulang perintahnya dengan --yes untuk menyetujuinya.",
      unknownError: "Terjadi kesalahan yang tidak diketahui",
      publicPayloadNotSupported: "Payload publik tidak didukung",
      invalidTokenPayload: "Payload token tidak valid",
      invalidToken: "Token tidak valid",
      signingFailed: "Gagal menandatangani token",
      userNotFound: "Pengguna tidak ditemukan",
      authenticationFailed: "Autentikasi gagal",
      invalidFormat: "Format sesi tidak valid",
      sessionExpired: "Sesi kedaluwarsa",
      notFound: "Sesi tidak ditemukan",
      readFailed: "Gagal membaca sesi",
      invalidData: "Data sesi tidak valid",
      writeFailed: "Gagal menulis sesi: {{error}}",
      deleteFailed: "Gagal menghapus sesi: {{error}}",
      storeFailed: "Gagal menyimpan sesi: {{error}}",
      clearFailed: "Gagal membersihkan sesi: {{error}}",
      setLeadIdCookieFailed: "Gagal menetapkan cookie ID calon pelanggan",
      remoteNoToken: "Sesi jarak jauh tidak memiliki token aktif",
      remoteExpired: "Sesi jarak jauh kedaluwarsa",
      remoteNotFound:
        "Sesi jarak jauh tidak ditemukan. Jalankan: vibe login --target remote",
      remoteReadFailed: "Gagal membaca sesi jarak jauh",
      remoteWriteFailed: "Gagal menulis sesi jarak jauh",
      remoteClearFailed: "Gagal membersihkan sesi jarak jauh",
      remoteNoConnection:
        "Tidak ada koneksi aktif untuk instans '{{instanceId}}'. Jalankan: vibe connect <url>",
      remoteNotLoggedIn:
        "Belum masuk ke host jarak jauh. Jalankan: vibe --remote login",
      remoteNoLeadId: "Gagal mendapatkan identitas dari host jarak jauh",
      remoteServerError: "Kesalahan server jarak jauh",
      remoteNotAvailable: "Eksekusi jarak jauh tidak tersedia di build ini",
    },
    endpoints: {
      endpointHandler: {
        error: {
          form_validation_failed: "Validasi formulir gagal",
          unauthorized: "Akses tanpa izin",
          errors: {
            unknown_validation_error: "Kesalahan validasi tidak diketahui",
            invalid_request_data: "Data permintaan tidak valid",
            invalid_url_parameters: "Parameter URL tidak valid",
          },
          general: {
            internal_server_error: "Kesalahan internal server",
          },
        },
      },
      renderers: {
        cliUi: {
          helpHandler: {
            noDescription: "Deskripsi tidak tersedia",
            flagDataDesc: "Berikan data permintaan dalam format JSON",
            flagUserTypeDesc:
              "Tentukan tipe pengguna (admin, customer, public)",
            flagLocaleDesc:
              "Tentukan bahasa dan wilayah (en-GLOBAL, de-DE, pl-PL)",
            flagOutputDesc: "Format keluaran (pretty, json)",
            flagVerboseDesc: "Tampilkan keluaran terperinci",
            flagDryRunDesc: "Simulasikan perintah tanpa menjalankannya",
            usageLabel: "Cara pakai",
            availableCommandsLabel: "Perintah yang tersedia",
            globalOptionsLabel: "Opsi global",
            examplesLabel: "Contoh",
          },
          noEndpoint: "Fitur ini belum tersedia. Coba lagi nanti",
          widgets: {
            common: {
              noDataAvailable: "Data tidak tersedia",
              noIssuesFound: "Tidak ada masalah yang ditemukan",
              invalidDataFormat: "Format data tidak valid",
              invalidFormType:
                "Konteks formulir tidak berupa status formulir Ink. Isian interaktif tidak dapat ditampilkan.",
              info: "Info",
              items: "item",
              andMoreItems: "dan {{count}} item lainnya",
              affectedFiles: "File terdampak",
              summary: "Ringkasan",
              files: "File",
              issues: "Masalah",
              other: "Lainnya",
              error: "Kesalahan",
              errors: "Kesalahan",
              warning: "Peringatan",
              warnings: "Peringatan",
              hints: {
                spaceToToggle: "(spasi untuk mengubah pilihan)",
                arrowsToChange: "(←/→ untuk mengubah)",
                dollarPrompt: "$ ",
                executing: "Menjalankan…",
                tabNextField:
                  "tab: isian berikutnya | enter: kirim | q/esc: keluar",
                ctrlCExitHint: "Tekan Ctrl+C lagi untuk keluar",
                escExitHint: "Tekan Esc lagi untuk keluar",
              },
            },
            pagination: {
              notImplemented:
                "CLI belum mendukung daftar per halaman. Gunakan filter untuk mempersempit hasil.",
            },
          },
        },
      },
    },
    interactive: {
      welcome: "Selamat datang di mode interaktif Vibe",
      goodbye: "Sampai jumpa!",
      help: {
        selectCategory: "Pilih kategori untuk menelusuri alat",
        selectTool: "Pilih alat untuk melihat detailnya",
        category: "Kategori  ",
        method: "Metode  ",
        credits: "Kredit  ",
        callAs: "Panggil dengan   ",
        fields: "Kolom",
        hintsNavSelect: "panah: pindah | enter: pilih | q: keluar",
        hintsNavSelectBack:
          "panah: pindah | enter: pilih | esc: kembali | q: keluar",
        hintsExecuteBack: "enter: jalankan | esc: kembali | q: keluar",
        hintsBack: "enter/esc: kembali | q: keluar",
        success: "Berhasil",
        error: "Kesalahan",
        result: "Hasil",
      },
      navigation: {
        rootName: "Direktori utama",
        directoryIcon: "📁",
        upIcon: "⬆️",
        goUp: "Naik satu tingkat",
        routeIcon: "🔗",
        routes: "Rute",
        settingsIcon: "⚙️",
        settings: "Pengaturan",
        exitIcon: "🚪",
        exit: "Keluar",
        navigate: "Telusuri",
        route: "Rute",
        method: "Metode",
        description: "Deskripsi",
        noDefinition: "Definisi tidak ditemukan",
        executionFailed: "Eksekusi gagal",
        executeAnother: "Jalankan perintah lain",
        selectLocale: "Pilih bahasa dan wilayah",
        englishGlobal: "Inggris (Global)",
        requestData: "Data permintaan",
        urlParameters: "Parameter URL",
        preview: "Pratinjau",
        executeWithParams: "Jalankan dengan parameter",
        navigationError: "Kesalahan navigasi",
        chooseSettingToModify: "Pilih pengaturan yang ingin diubah",
        outputFormatCurrent: "Format keluaran (saat ini",
        verboseModeCurrent: "Mode keluaran terperinci (saat ini",
        localeCurrent: "Bahasa dan wilayah (saat ini",
        backToMainMenu: "Kembali ke menu utama",
        chooseOutputFormat: "Pilih format keluaran",
        prettyFormatted: "Tampilan rapi",
        jsonRaw: "JSON (mentah)",
        enableVerboseOutput: "Tampilkan keluaran terperinci",
        chooseLocale: "Pilih bahasa dan wilayah",
        german: "Bahasa Jerman",
        polish: "Bahasa Polandia",
        settingUpdated: "Pengaturan berhasil diperbarui",
        viewAllRoutes: "Lihat semua rute",
        selectRoute: "Pilih rute yang ingin dijalankan",
        backToNavigation: "Kembali ke navigasi",
      },
    },
  },
};
