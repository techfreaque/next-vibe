import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Klien IMAP",
  tag: "Klien IMAP",
  tags: {
    health: "Kondisi",
    monitoring: "Pemantauan",
    sync: "Sinkronisasi",
    accounts: "Akun",
    folders: "Folder",
    messages: "Pesan",
    config: "Konfigurasi",
  },
  messages: {
    tag: "Pesan",
    id: {
      widget: {
        markRead: "Tandai sudah dibaca",
        markUnread: "Tandai belum dibaca",
        flag: "Tandai",
        unflag: "Hapus tanda",
      },
    },
    errors: {
      server: { title: "Kesalahan server" },
      notFound: { title: "Pesan tidak ditemukan" },
      accountNotFound: { title: "Akun tidak ditemukan" },
      syncFailed: { title: "Sinkronisasi gagal" },
      syncSuccess: { message: "Pesan berhasil disinkronkan" },
      list: {
        get: {
          errors: {
            server: {
              title: "Terjadi kesalahan server saat mengambil daftar pesan",
            },
          },
        },
      },
    },
  },
  sync: {
    category: "Klien IMAP",

    title: "Sinkronisasi IMAP",
    description: "Layanan sinkronisasi IMAP",
    container: {
      title: "Konfigurasi sinkronisasi IMAP",
      description: "Atur parameter sinkronisasi IMAP",
    },
    accountIds: {
      label: "ID akun",
      description: "ID akun IMAP yang akan disinkronkan",
      placeholder: "Masukkan ID akun, pisahkan dengan koma",
    },
    force: {
      label: "Paksa sinkronisasi",
      description: "Tetap sinkronkan meski baru saja disinkronkan",
    },
    dryRun: {
      label: "Simulasi",
      description: "Coba jalankan tanpa menerapkan perubahan",
    },
    maxMessages: {
      label: "Batas jumlah pesan",
      description: "Jumlah maksimum pesan yang disinkronkan per folder",
      placeholder: "Masukkan jumlah maksimum pesan",
    },
    post: {
      title: "Sinkronkan",
      description: "Endpoint untuk menjalankan sinkronisasi",
      form: {
        title: "Konfigurasi sinkronisasi",
        description: "Atur parameter sinkronisasi",
      },
      response: {
        title: "Respons",
        description: "Data respons sinkronisasi",
        result: {
          title: "Hasil sinkronisasi",
          description: "Rincian hasil sinkronisasi",
          accountsProcessed: "Akun diproses",
          foldersProcessed: "Folder diproses",
          messagesProcessed: "Pesan diproses",
          messagesAdded: "Pesan ditambahkan",
          messagesUpdated: "Pesan diperbarui",
          messagesDeleted: "Pesan dihapus",
          duration: "Durasi",
        },
        errors: {
          error: {
            title: "Kesalahan sinkronisasi",
            description: "Rincian kesalahan",
            code: "Kode kesalahan",
            message: "Pesan kesalahan",
          },
        },
      },
      errors: {
        unauthorized: {
          title: "Perlu masuk",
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
          title: "Kesalahan tak dikenal",
          description: "Terjadi kesalahan tak dikenal",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Terjadi kesalahan jaringan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Akses ditolak",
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
    errors: {
      unauthorized: {
        title: "Perlu masuk",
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
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak",
      },
    },
    success: {
      title: "Berhasil",
      description: "Operasi berhasil diselesaikan",
    },
    widget: {
      title: "Sinkronisasi penuh IMAP",
      options: "Pilihan sinkronisasi",
      noAccounts: "Belum ada akun IMAP yang disiapkan",
      result: "Hasil sinkronisasi",
      duration: "Durasi",
      errors: "Kesalahan",
      accountsProcessed: "Akun diproses",
      foldersProcessed: "Folder diproses",
      messagesProcessed: "Pesan diproses",
      messagesAdded: "Pesan ditambahkan",
      messagesUpdated: "Pesan diperbarui",
      messagesDeleted: "Pesan dihapus",
      submit: "Mulai sinkronisasi",
      submitting: "Menyinkronkan...",
    },
  },
  imapErrors: {
    accounts: {
      post: {
        error: {
          duplicate: {
            title: "Akun sudah ada",
          },
          server: {
            title: "Terjadi kesalahan server saat membuat akun",
          },
        },
      },
      get: {
        error: {
          not_found: {
            title: "Akun tidak ditemukan",
          },
          server: {
            title: "Terjadi kesalahan server saat mengambil akun",
          },
        },
      },
      put: {
        error: {
          not_found: {
            title: "Akun tidak ditemukan",
          },
          duplicate: {
            title: "Sudah ada akun dengan email ini",
          },
          server: {
            title: "Terjadi kesalahan server saat memperbarui akun",
          },
        },
      },
      delete: {
        error: {
          not_found: {
            title: "Akun tidak ditemukan",
          },
          server: {
            title: "Terjadi kesalahan server saat menghapus akun",
          },
        },
        success: {
          title: "Akun berhasil dihapus",
        },
      },
    },
    folders: {
      get: {
        error: {
          not_found: {
            title: "Folder tidak ditemukan",
          },
          server: {
            title: "Terjadi kesalahan server saat mengambil folder",
          },
        },
      },
      sync: {
        error: {
          missing_account: {
            title: "Akun untuk menyinkronkan folder tidak ditemukan",
          },
        },
      },
    },
    messages: {
      get: {
        error: {
          not_found: {
            title: "Pesan tidak ditemukan",
          },
          server: {
            title: "Terjadi kesalahan server saat mengambil pesan",
          },
        },
      },
    },
    connection: {
      failed: "Koneksi gagal",
      timeout: {
        title: "Koneksi melewati batas waktu",
      },
      test: {
        failed: "Uji koneksi gagal",
      },
      close: {
        failed: "Koneksi gagal ditutup",
      },
      folders: {
        list: {
          failed: "Daftar folder gagal dimuat",
        },
      },
      messages: {
        list: {
          failed: "Daftar pesan gagal dimuat",
        },
      },
    },
    sync: {
      failed: "Sinkronisasi gagal",
      account: {
        failed: "Sinkronisasi akun gagal ({{error}})",
      },
      folder: {
        failed: "Sinkronisasi folder gagal",
      },
      message: {
        failed: "Sinkronisasi pesan gagal",
      },
      post: {
        error: {
          server: {
            title: "Terjadi kesalahan server saat sinkronisasi",
          },
        },
      },
    },
    validation: {
      account: {
        username: {
          required: "Nama pengguna wajib diisi",
        },
        port: {
          invalid: "Nomor port tidak valid",
        },
        host: {
          invalid: "Host tidak valid",
        },
      },
    },
  },
  imap: {
    "example.com": "imap.example.com",
    "gmail.com": "imap.gmail.com",
    connection: {
      test: {
        success: "Uji koneksi berhasil",
        failed: "Uji koneksi gagal",
        timeout: "Uji koneksi melewati batas waktu",
      },
    },
    sync: {
      messages: {
        accounts: {
          success: "Semua akun berhasil disinkronkan",
          successWithErrors: "Sinkronisasi beberapa akun mengalami kesalahan",
        },
        account: {
          success: "Akun berhasil disinkronkan",
          successWithErrors: "Sinkronisasi akun selesai dengan kesalahan",
        },
        folders: {
          success: "Folder berhasil disinkronkan",
          successWithErrors: "Sinkronisasi folder selesai dengan kesalahan",
        },
        messages: {
          success: "Pesan berhasil disinkronkan",
          successWithErrors: "Sinkronisasi pesan selesai dengan kesalahan",
        },
      },
      errors: {
        default: "Sinkronisasi IMAP gagal",
        account_failed: "Sinkronisasi akun gagal ({{error}})",
        folder_sync_failed: "Sinkronisasi folder gagal ({{error}})",
        message_sync_error: "Kesalahan saat menyinkronkan pesan",
        message_sync_failed: "Sinkronisasi pesan gagal",
      },
    },
  },
  enums: {
    loggingLevel: {
      error: "Kesalahan",
      warn: "Peringatan",
      info: "Info",
      debug: "Debug",
    },
    syncStatus: {
      pending: "Menunggu",
      syncing: "Menyinkronkan",
      synced: "Tersinkron",
      error: "Kesalahan",
    },
    overallSyncStatus: {
      idle: "Siaga",
      running: "Berjalan",
      completed: "Selesai",
      failed: "Gagal",
      cancelled: "Dibatalkan",
    },
    sortOrder: {
      asc: "Naik",
      desc: "Turun",
    },
    authMethod: {
      plain: "Plain",
      oauth2: "OAuth2",
      xoauth2: "XOAuth2",
    },
    imapAuthMethod: {
      plain: "Plain",
      oauth2: "OAuth2",
      xoauth2: "XOAuth2",
    },
    specialUseType: {
      inbox: "Kotak masuk",
      sent: "Terkirim",
      drafts: "Draf",
      trash: "Sampah",
      junk: "Spam",
      archive: "Arsip",
    },
    folderSortField: {
      name: "Nama",
      displayName: "Nama tampilan",
      messageCount: "Jumlah pesan",
      unseenCount: "Jumlah pesan belum dibaca",
      createdAt: "Waktu dibuat",
    },
    accountSortField: {
      name: "Nama",
      email: "Email",
      host: "Host",
      enabled: "Aktif",
      lastSyncAt: "Sinkronisasi terakhir",
      createdAt: "Waktu dibuat",
    },
    connectionStatus: {
      disconnected: "Terputus",
      connecting: "Menghubungkan",
      connected: "Terhubung",
      error: "Kesalahan",
      timeout: "Melewati batas waktu",
    },
    syncStatusFilter: {
      all: "Semua status sinkronisasi",
    },
    accountStatusFilter: {
      all: "Semua status akun",
      enabled: "Aktif",
      disabled: "Nonaktif",
    },
    accountFilter: {
      all: "Semua akun",
    },
    messageSortField: {
      subject: "Subjek",
      senderName: "Nama pengirim",
      senderEmail: "Email pengirim",
      recipientEmail: "Email penerima",
      recipientName: "Nama penerima",
      isRead: "Status baca",
      isFlagged: "Ditandai",
      messageSize: "Ukuran pesan",
      sentAt: "Waktu dikirim",
      createdAt: "Waktu dibuat",
    },
    messageStatusFilter: {
      all: "Semua pesan",
      read: "Sudah dibaca",
      unread: "Belum dibaca",
      flagged: "Ditandai",
      unflagged: "Tanpa tanda",
      draft: "Draf",
      deleted: "Dihapus",
      hasAttachments: "Ada lampiran",
      noAttachments: "Tanpa lampiran",
    },
    healthStatus: {
      healthy: "Sehat",
      warning: "Peringatan",
      error: "Kesalahan",
      maintenance: "Pemeliharaan",
    },
    performanceStatus: {
      good: "Baik",
      warning: "Peringatan",
      error: "Kesalahan",
    },
  },
};
