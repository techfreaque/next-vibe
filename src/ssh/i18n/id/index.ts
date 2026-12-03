import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "SSH",
  type: "SSH",

  enums: {
    authType: {
      password: "Kata sandi",
      privateKey: "Kunci privat (PEM)",
      keyAgent: "Agen SSH",
      local: "Mesin lokal",
    },
    clusterRole: {
      none: "Tanpa peran klaster",
      controlPlane: "Control Plane",
      worker: "Worker",
      storage: "Penyimpanan",
    },
    shell: {
      bash: "/bin/bash",
      zsh: "/usr/bin/zsh",
      sh: "/bin/sh",
      fish: "/usr/bin/fish",
      dash: "/bin/dash",
      nologin: "/usr/sbin/nologin",
    },
  },

  errors: {
    localModeOnly: {
      title: "Khusus mode lokal",
      description: "Fitur ini hanya tersedia di LOCAL_MODE",
    },
    adminOnly: {
      title: "Khusus admin",
      description: "Hanya admin yang dapat mengakses fitur mesin",
    },
    connectionNotFound: "Koneksi tidak ditemukan",
    sessionNotFound: "Sesi tidak ditemukan",
    fileNotFound: "Berkas tidak ditemukan",
    directoryNotFound: "Direktori tidak ditemukan",
    permissionDenied: "Izin ditolak",
    sshSecretKeyNotSet:
      "Variabel lingkungan JWT_SECRET_KEY belum diatur. Tambahkan nilai hex 32-byte untuk mengaktifkan mode SSH.",
    encryptionFailed: "Enkripsi gagal. JWT_SECRET_KEY mungkin tidak valid.",
    noRowReturned: "Tidak ada baris yang dikembalikan dari proses sisip",
    notImplemented: {
      test: "Backend SSH belum diimplementasikan. Koneksi jarak jauh belum dapat diuji.",
      local:
        "Backend SSH belum diimplementasikan. Kosongkan connectionId untuk menjalankan secara lokal.",
      fileList:
        "Backend SSH belum diimplementasikan untuk melihat daftar berkas",
      fileRead: "Backend SSH belum diimplementasikan untuk membaca berkas",
      fileWrite: "Backend SSH belum diimplementasikan untuk menulis berkas",
      session:
        "Sesi SSH PTY belum diimplementasikan. Gunakan ssh_exec_POST untuk perintah jarak jauh.",
    },
    fingerprintMismatch:
      "Sidik jari host berubah. Berpotensi serangan MITM. Gunakan acknowledgeNewFingerprint=true untuk melanjutkan.",
    noDefaultConnection:
      "Belum ada koneksi SSH bawaan. Buat koneksi lalu tetapkan sebagai bawaan.",
    sshConnectionFailed: "Koneksi SSH gagal",
    sshAuthFailed: "Autentikasi SSH gagal",
    connectTimeout: "Waktu koneksi habis",
    invalidWorkingDir:
      "Direktori kerja tidak valid: harus jalur absolut tanpa segmen '..'",
    invalidPath: "Jalur tidak valid: harus absolut tanpa segmen '..'",
    parentDirNotFound:
      "Direktori induk tidak ditemukan. Atur createDirs=true untuk membuatnya.",
    commandTimedOut: "Waktu eksekusi perintah habis",
    cannotDeleteCurrentUser: "Tidak dapat menghapus pengguna proses saat ini",
    cannotDeleteSystemUser:
      "Tidak dapat menghapus pengguna sistem (uid < 1000)",
    userNotFound: "Pengguna tidak ditemukan",
    userAlreadyExists: "Pengguna sudah ada",
    invalidUsername:
      "Nama pengguna tidak valid: harus huruf kecil, angka, atau tanda hubung, diawali huruf",
  },

  session: {
    read: {
      get: {
        title: "Baca keluaran sesi SSH",
        description: "Baca keluaran buffer dari sesi SSH yang aktif",
        fields: {
          sessionId: {
            label: "ID sesi",
            description: "ID sesi SSH yang akan dibaca",
          },
          waitMs: {
            label: "Tunggu (ms)",
            description: "Waktu tunggu keluaran dalam milidetik",
          },
          maxBytes: {
            label: "Maks. byte",
            description: "Jumlah byte maksimum yang dibaca",
          },
        },
        response: {
          output: { title: "Keluaran" },
          eof: { title: "EOF" },
          status: { title: "Status" },
        },
        success: {
          title: "Keluaran sesi dibaca",
          description: "Keluaran sesi berhasil dibaca",
        },
        errors: {
          validation: {
            title: "Kesalahan validasi",
            description: "Parameter pembacaan sesi tidak valid",
          },
          unauthorized: {
            title: "Belum masuk",
            description: "Autentikasi diperlukan",
          },
          forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
          server: {
            title: "Kesalahan server",
            description: "Gagal membaca keluaran sesi",
          },
          notFound: {
            title: "Sesi tidak ditemukan",
            description: "Sesi SSH tidak ditemukan",
          },
          unknown: {
            title: "Kesalahan tidak diketahui",
            description: "Terjadi kesalahan yang tidak terduga",
          },
          unsavedChanges: {
            title: "Perubahan belum disimpan",
            description: "Terdeteksi perubahan yang belum disimpan",
          },
          conflict: { title: "Konflik", description: "Terjadi konflik" },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi kesalahan jaringan",
          },
        },
      },
    },
    close: {
      post: {
        title: "Tutup sesi SSH",
        description: "Tutup sesi SSH yang aktif",
        fields: {
          sessionId: {
            label: "ID sesi",
            description: "ID sesi SSH yang akan ditutup",
          },
        },
        response: {
          ok: { title: "Berhasil" },
        },
        success: {
          title: "Sesi ditutup",
          description: "Sesi SSH berhasil ditutup",
        },
        errors: {
          validation: {
            title: "Kesalahan validasi",
            description: "Parameter penutupan sesi tidak valid",
          },
          unauthorized: {
            title: "Belum masuk",
            description: "Autentikasi diperlukan",
          },
          forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
          server: {
            title: "Kesalahan server",
            description: "Gagal menutup sesi",
          },
          notFound: {
            title: "Sesi tidak ditemukan",
            description: "Sesi SSH tidak ditemukan",
          },
          unknown: {
            title: "Kesalahan tidak diketahui",
            description: "Terjadi kesalahan yang tidak terduga",
          },
          unsavedChanges: {
            title: "Perubahan belum disimpan",
            description: "Terdeteksi perubahan yang belum disimpan",
          },
          conflict: { title: "Konflik", description: "Terjadi konflik" },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi kesalahan jaringan",
          },
        },
      },
    },
    write: {
      post: {
        title: "Kirim input ke sesi SSH",
        description: "Kirim teks masukan ke sesi SSH yang aktif",
        fields: {
          sessionId: {
            label: "ID sesi",
            description: "ID sesi SSH tujuan",
          },
          input: {
            label: "Input",
            description: "Teks masukan yang dikirim ke sesi",
          },
          raw: {
            label: "Mentah",
            description: "Kirim masukan sebagai byte mentah tanpa baris baru",
          },
        },
        response: {
          ok: { title: "Berhasil" },
        },
        success: {
          title: "Input terkirim",
          description: "Masukan berhasil dikirim ke sesi",
        },
        errors: {
          validation: {
            title: "Kesalahan validasi",
            description: "Parameter penulisan tidak valid",
          },
          unauthorized: {
            title: "Belum masuk",
            description: "Autentikasi diperlukan",
          },
          forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
          server: {
            title: "Kesalahan server",
            description: "Gagal mengirim masukan ke sesi",
          },
          notFound: {
            title: "Sesi tidak ditemukan",
            description: "Sesi SSH tidak ditemukan",
          },
          unknown: {
            title: "Kesalahan tidak diketahui",
            description: "Terjadi kesalahan yang tidak terduga",
          },
          unsavedChanges: {
            title: "Perubahan belum disimpan",
            description: "Terdeteksi perubahan yang belum disimpan",
          },
          conflict: { title: "Konflik", description: "Terjadi konflik" },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi kesalahan jaringan",
          },
        },
      },
    },
    open: {
      post: {
        title: "Buka sesi SSH",
        description: "Buka sesi terminal SSH interaktif",
        fields: {
          connectionId: {
            label: "ID koneksi",
            description: "ID koneksi SSH yang digunakan",
          },
          name: {
            label: "Nama sesi",
            description: "Nama opsional untuk sesi",
          },
          cols: {
            label: "Kolom",
            description: "Lebar terminal dalam jumlah kolom",
          },
          rows: {
            label: "Baris",
            description: "Tinggi terminal dalam jumlah baris",
          },
        },
        disconnected: "Terputus",
        response: {
          sessionId: { title: "ID sesi" },
          status: { title: "Status" },
          shell: { title: "Shell" },
        },
        success: {
          title: "Sesi dibuka",
          description: "Sesi SSH berhasil dibuka",
        },
        errors: {
          validation: {
            title: "Kesalahan validasi",
            description: "Parameter sesi tidak valid",
          },
          unauthorized: {
            title: "Belum masuk",
            description: "Autentikasi diperlukan",
          },
          forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
          server: {
            title: "Kesalahan server",
            description: "Gagal membuka sesi",
          },
          notFound: {
            title: "Koneksi tidak ditemukan",
            description: "Koneksi SSH tidak ditemukan",
          },
          unknown: {
            title: "Kesalahan tidak diketahui",
            description: "Terjadi kesalahan yang tidak terduga",
          },
          unsavedChanges: {
            title: "Perubahan belum disimpan",
            description: "Terdeteksi perubahan yang belum disimpan",
          },
          conflict: { title: "Konflik", description: "Terjadi konflik" },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi kesalahan jaringan",
          },
        },
      },
    },
  },

  terminal: {
    get: {
      title: "Terminal SSH",
      description: "Widget terminal SSH interaktif",
      response: {
        ok: { title: "Terminal siap" },
      },
      success: {
        title: "Terminal siap",
        description: "Terminal SSH siap digunakan",
      },
      errors: {
        unauthorized: {
          title: "Belum masuk",
          description: "Autentikasi diperlukan",
        },
        server: {
          title: "Kesalahan server",
          description: "Kesalahan terminal",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Terdeteksi perubahan yang belum disimpan",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Sumber daya tidak ditemukan",
        },
        conflict: { title: "Konflik", description: "Terjadi konflik" },
        network: {
          title: "Kesalahan jaringan",
          description: "Terjadi kesalahan jaringan",
        },
        validation: {
          title: "Kesalahan validasi",
          description: "Validasi gagal",
        },
        forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
      },
    },
  },

  files: {
    read: {
      get: {
        title: "Baca berkas jarak jauh",
        description: "Baca isi berkas melalui SSH",
        fields: {
          connectionId: {
            label: "ID koneksi",
            description: "Koneksi SSH yang digunakan",
            placeholder: "uuid",
          },
          path: {
            label: "Jalur berkas",
            description: "Jalur absolut ke berkas",
            placeholder: "/etc/hosts",
          },
          maxBytes: {
            label: "Maks. byte",
            description: "Jumlah byte maksimum yang dibaca",
            placeholder: "102400",
          },
          offset: {
            label: "Offset",
            description: "Posisi byte awal untuk mulai membaca",
            placeholder: "0",
          },
        },
        response: {
          content: { title: "Isi" },
          size: { title: "Ukuran" },
          truncated: { title: "Terpotong" },
          encoding: { title: "Pengodean" },
        },
        success: {
          title: "Berkas dibaca",
          description: "Isi berkas berhasil diambil",
        },
        errors: {
          validation: {
            title: "Kesalahan validasi",
            description: "Parameter pembacaan berkas tidak valid",
          },
          unauthorized: {
            title: "Belum masuk",
            description: "Autentikasi diperlukan",
          },
          forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
          server: {
            title: "Kesalahan server",
            description: "Gagal membaca berkas",
          },
          notFound: {
            title: "Berkas tidak ditemukan",
            description: "Berkas atau koneksi tidak ditemukan",
          },
          unknown: {
            title: "Kesalahan tidak diketahui",
            description: "Terjadi kesalahan yang tidak terduga",
          },
          unsavedChanges: {
            title: "Perubahan belum disimpan",
            description: "Terdeteksi perubahan yang belum disimpan",
          },
          conflict: { title: "Konflik", description: "Terjadi konflik" },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi kesalahan jaringan",
          },
        },
      },
    },
    list: {
      get: {
        title: "Daftar berkas jarak jauh",
        description: "Tampilkan berkas dalam direktori jarak jauh melalui SSH",
        fields: {
          connectionId: {
            label: "ID koneksi",
            description: "Koneksi SSH yang digunakan",
            placeholder: "uuid",
          },
          path: {
            label: "Jalur direktori",
            description: "Jalur absolut ke direktori",
            placeholder: "/",
          },
        },
        response: {
          entries: { title: "Entri" },
          currentPath: { title: "Jalur saat ini" },
        },
        success: {
          title: "Direktori dimuat",
          description: "Isi direktori berhasil diambil",
        },
        errors: {
          validation: {
            title: "Kesalahan validasi",
            description: "Parameter daftar tidak valid",
          },
          unauthorized: {
            title: "Belum masuk",
            description: "Autentikasi diperlukan",
          },
          forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
          server: {
            title: "Kesalahan server",
            description: "Gagal memuat daftar direktori",
          },
          notFound: {
            title: "Tidak ditemukan",
            description: "Direktori atau koneksi tidak ditemukan",
          },
          unknown: {
            title: "Kesalahan tidak diketahui",
            description: "Terjadi kesalahan yang tidak terduga",
          },
          unsavedChanges: {
            title: "Perubahan belum disimpan",
            description: "Terdeteksi perubahan yang belum disimpan",
          },
          conflict: { title: "Konflik", description: "Terjadi konflik" },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi kesalahan jaringan",
          },
        },
      },
    },
    write: {
      post: {
        title: "Tulis berkas jarak jauh",
        description: "Tulis isi ke berkas melalui SSH",
        fields: {
          connectionId: {
            label: "ID koneksi",
            description: "Koneksi SSH yang digunakan",
            placeholder: "uuid",
          },
          path: {
            label: "Jalur berkas",
            description: "Jalur absolut tujuan penulisan",
            placeholder: "/tmp/file.txt",
          },
          content: {
            label: "Isi",
            description: "Isi yang akan ditulis ke berkas",
            placeholder: "isi berkas",
          },
          createDirs: {
            label: "Buat direktori",
            description: "Buat direktori induk jika belum ada",
          },
        },
        response: {
          ok: { title: "Berhasil" },
          bytesWritten: { title: "Byte tertulis" },
        },
        success: {
          title: "Berkas ditulis",
          description: "Berkas berhasil ditulis",
        },
        errors: {
          validation: {
            title: "Kesalahan validasi",
            description: "Parameter penulisan berkas tidak valid",
          },
          unauthorized: {
            title: "Belum masuk",
            description: "Autentikasi diperlukan",
          },
          forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
          server: {
            title: "Kesalahan server",
            description: "Gagal menulis berkas",
          },
          notFound: {
            title: "Tidak ditemukan",
            description: "Jalur atau koneksi tidak ditemukan",
          },
          unknown: {
            title: "Kesalahan tidak diketahui",
            description: "Terjadi kesalahan yang tidak terduga",
          },
          unsavedChanges: {
            title: "Perubahan belum disimpan",
            description: "Terdeteksi perubahan yang belum disimpan",
          },
          conflict: { title: "Konflik", description: "Terjadi konflik" },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi kesalahan jaringan",
          },
        },
      },
    },
  },

  linux: {
    users: {
      list: {
        get: {
          title: "Daftar pengguna Linux",
          description:
            "Tampilkan pengguna Linux di server jarak jauh melalui SSH",
          response: {
            users: { title: "Pengguna" },
          },
          success: {
            title: "Daftar pengguna dimuat",
            description: "Pengguna Linux berhasil diambil",
          },
          errors: {
            validation: {
              title: "Kesalahan validasi",
              description: "Validasi gagal",
            },
            unauthorized: {
              title: "Belum masuk",
              description: "Autentikasi diperlukan",
            },
            forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
            server: {
              title: "Kesalahan server",
              description: "Gagal memuat daftar pengguna",
            },
            notFound: {
              title: "Tidak ditemukan",
              description: "Sumber daya tidak ditemukan",
            },
            unknown: {
              title: "Kesalahan tidak diketahui",
              description: "Terjadi kesalahan yang tidak terduga",
            },
            unsavedChanges: {
              title: "Perubahan belum disimpan",
              description: "Terdeteksi perubahan yang belum disimpan",
            },
            conflict: { title: "Konflik", description: "Terjadi konflik" },
            network: {
              title: "Kesalahan jaringan",
              description: "Terjadi kesalahan jaringan",
            },
          },
        },
      },
      username: {
        delete: {
          title: "Hapus pengguna Linux",
          description:
            "Hapus pengguna Linux dari server jarak jauh melalui SSH",
          fields: {
            removeHome: {
              label: "Hapus direktori home",
              description: "Hapus juga direktori home milik pengguna",
            },
          },
          response: {
            ok: { title: "Berhasil" },
          },
          success: {
            title: "Pengguna dihapus",
            description: "Pengguna Linux berhasil dihapus",
          },
          errors: {
            validation: {
              title: "Kesalahan validasi",
              description: "Validasi gagal",
            },
            unauthorized: {
              title: "Belum masuk",
              description: "Autentikasi diperlukan",
            },
            forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
            server: {
              title: "Kesalahan server",
              description: "Gagal menghapus pengguna",
            },
            notFound: {
              title: "Pengguna tidak ditemukan",
              description: "Pengguna Linux tidak ditemukan",
            },
            unknown: {
              title: "Kesalahan tidak diketahui",
              description: "Terjadi kesalahan yang tidak terduga",
            },
            unsavedChanges: {
              title: "Perubahan belum disimpan",
              description: "Terdeteksi perubahan yang belum disimpan",
            },
            conflict: { title: "Konflik", description: "Terjadi konflik" },
            network: {
              title: "Kesalahan jaringan",
              description: "Terjadi kesalahan jaringan",
            },
          },
        },
      },
      create: {
        post: {
          title: "Buat pengguna Linux",
          description: "Buat pengguna Linux di server jarak jauh melalui SSH",
          fields: {
            username: {
              label: "Nama pengguna",
              description: "Nama pengguna untuk akun baru",
              placeholder: "deploy",
            },
            groups: {
              label: "Grup",
              description: "Grup tambahan untuk pengguna ini",
              placeholder: "sudo,docker",
            },
            shell: {
              label: "Shell",
              description: "Shell login untuk pengguna",
              placeholder: "/bin/bash",
            },
            homeDir: {
              label: "Direktori home",
              description: "Jalur direktori home",
              placeholder: "/home/deploy",
            },
            sudoAccess: {
              label: "Akses sudo",
              description: "Berikan akses sudo kepada pengguna",
            },
          },
          response: {
            ok: { title: "Berhasil" },
            uid: { title: "UID" },
            gid: { title: "GID" },
            homeDirectory: { title: "Direktori home" },
            shell: { title: "Shell" },
          },
          success: {
            title: "Pengguna dibuat",
            description: "Pengguna Linux berhasil dibuat",
          },
          errors: {
            validation: {
              title: "Kesalahan validasi",
              description: "Validasi gagal",
            },
            unauthorized: {
              title: "Belum masuk",
              description: "Autentikasi diperlukan",
            },
            forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
            server: {
              title: "Kesalahan server",
              description: "Gagal membuat pengguna",
            },
            notFound: {
              title: "Tidak ditemukan",
              description: "Koneksi tidak ditemukan",
            },
            unknown: {
              title: "Kesalahan tidak diketahui",
              description: "Terjadi kesalahan yang tidak terduga",
            },
            unsavedChanges: {
              title: "Perubahan belum disimpan",
              description: "Terdeteksi perubahan yang belum disimpan",
            },
            conflict: { title: "Konflik", description: "Terjadi konflik" },
            network: {
              title: "Kesalahan jaringan",
              description: "Terjadi kesalahan jaringan",
            },
          },
        },
      },
    },
  },

  exec: {
    post: {
      title: "Jalankan perintah SSH",
      description: "Jalankan perintah di server jarak jauh melalui SSH",
      fields: {
        connectionId: {
          label: "ID koneksi",
          description: "Koneksi SSH yang digunakan",
          placeholder: "uuid",
        },
        command: {
          label: "Perintah",
          description: "Perintah yang akan dijalankan",
          placeholder: "ls -la",
        },
        workingDir: {
          label: "Direktori kerja",
          description: "Direktori kerja untuk perintah",
          placeholder: "/home/user",
        },
        timeoutMs: {
          label: "Batas waktu (ms)",
          description: "Batas waktu perintah dalam milidetik",
          placeholder: "30000",
        },
      },
      response: {
        stdout: { title: "Stdout" },
        stderr: { title: "Stderr" },
        exitCode: { title: "Kode keluar" },
        status: { title: "Status" },
        durationMs: { title: "Durasi (ms)" },
        backend: { title: "Backend" },
        truncated: { title: "Terpotong" },
      },
      success: {
        title: "Perintah dijalankan",
        description: "Perintah berhasil dijalankan",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Parameter perintah tidak valid",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Autentikasi diperlukan",
        },
        forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
        server: {
          title: "Kesalahan server",
          description: "Eksekusi perintah gagal",
        },
        notFound: {
          title: "Koneksi tidak ditemukan",
          description: "Koneksi SSH tidak ditemukan",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Terdeteksi perubahan yang belum disimpan",
        },
        conflict: { title: "Konflik", description: "Terjadi konflik" },
        network: {
          title: "Kesalahan jaringan",
          description: "Terjadi kesalahan jaringan",
        },
      },
    },
  },

  connections: {
    id: {
      get: {
        title: "Ambil koneksi SSH",
        description: "Ambil detail koneksi SSH",
        response: {
          id: { title: "ID" },
          label: { title: "Label" },
          host: { title: "Host" },
          port: { title: "Port" },
          username: { title: "Nama pengguna" },
          authType: { title: "Jenis autentikasi" },
          isDefault: { title: "Bawaan" },
          fingerprint: { title: "Sidik jari" },
          notes: { title: "Catatan" },
          createdAt: { title: "Dibuat pada" },
        },
        success: {
          title: "Koneksi ditemukan",
          description: "Koneksi SSH berhasil diambil",
        },
        errors: {
          validation: {
            title: "Kesalahan validasi",
            description: "Validasi gagal",
          },
          unauthorized: {
            title: "Belum masuk",
            description: "Autentikasi diperlukan",
          },
          forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
          server: {
            title: "Kesalahan server",
            description: "Gagal mengambil koneksi",
          },
          notFound: {
            title: "Koneksi tidak ditemukan",
            description: "Koneksi SSH tidak ditemukan",
          },
          unknown: {
            title: "Kesalahan tidak diketahui",
            description: "Terjadi kesalahan yang tidak terduga",
          },
          unsavedChanges: {
            title: "Perubahan belum disimpan",
            description: "Terdeteksi perubahan yang belum disimpan",
          },
          conflict: { title: "Konflik", description: "Terjadi konflik" },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi kesalahan jaringan",
          },
        },
      },
    },
    list: {
      get: {
        title: "Daftar koneksi SSH",
        description: "Tampilkan semua koneksi SSH",
        response: {
          connections: { title: "Koneksi" },
        },
        success: {
          title: "Daftar koneksi dimuat",
          description: "Koneksi SSH berhasil diambil",
        },
        errors: {
          validation: {
            title: "Kesalahan validasi",
            description: "Validasi gagal",
          },
          unauthorized: {
            title: "Belum masuk",
            description: "Autentikasi diperlukan",
          },
          forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
          server: {
            title: "Kesalahan server",
            description: "Gagal memuat daftar koneksi",
          },
          notFound: {
            title: "Tidak ditemukan",
            description: "Tidak ada koneksi ditemukan",
          },
          unknown: {
            title: "Kesalahan tidak diketahui",
            description: "Terjadi kesalahan yang tidak terduga",
          },
          unsavedChanges: {
            title: "Perubahan belum disimpan",
            description: "Terdeteksi perubahan yang belum disimpan",
          },
          conflict: { title: "Konflik", description: "Terjadi konflik" },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi kesalahan jaringan",
          },
        },
      },
    },
    create: {
      post: {
        title: "Buat koneksi SSH",
        description: "Buat koneksi SSH baru",
        fields: {
          label: {
            label: "Label",
            description: "Nama yang mudah dikenali untuk koneksi",
            placeholder: "prod-web-01",
          },
          host: {
            label: "Host",
            description: "Nama host atau IP server SSH",
            placeholder: "192.168.1.1",
          },
          port: {
            label: "Port",
            description: "Port server SSH",
            placeholder: "22",
          },
          username: {
            label: "Nama pengguna",
            description: "Nama pengguna SSH",
            placeholder: "deploy",
          },
          authType: {
            label: "Jenis autentikasi",
            description: "Metode autentikasi",
          },
          secret: {
            label: "Rahasia",
            description: "Kata sandi atau kunci privat",
          },
          passphrase: {
            label: "Frasa sandi",
            description: "Frasa sandi kunci privat (jika ada)",
          },
          isDefault: {
            label: "Bawaan",
            description: "Jadikan koneksi bawaan",
          },
          clusterRole: {
            label: "Peran klaster",
            description: "Peran server ini di klaster k8s",
          },
          notes: {
            label: "Catatan",
            description: "Catatan opsional tentang koneksi ini",
          },
        },
        response: {
          id: { title: "ID" },
        },
        success: {
          title: "Koneksi dibuat",
          description: "Koneksi SSH berhasil dibuat",
        },
        errors: {
          validation: {
            title: "Kesalahan validasi",
            description: "Parameter koneksi tidak valid",
          },
          unauthorized: {
            title: "Belum masuk",
            description: "Autentikasi diperlukan",
          },
          forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
          server: {
            title: "Kesalahan server",
            description: "Gagal membuat koneksi",
          },
          notFound: {
            title: "Tidak ditemukan",
            description: "Sumber daya tidak ditemukan",
          },
          unknown: {
            title: "Kesalahan tidak diketahui",
            description: "Terjadi kesalahan yang tidak terduga",
          },
          unsavedChanges: {
            title: "Perubahan belum disimpan",
            description: "Terdeteksi perubahan yang belum disimpan",
          },
          conflict: { title: "Konflik", description: "Terjadi konflik" },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi kesalahan jaringan",
          },
        },
      },
    },
    test: {
      post: {
        title: "Uji koneksi SSH",
        description: "Uji koneksi SSH",
        fields: {
          connectionId: {
            label: "ID koneksi",
            description: "ID koneksi SSH yang akan diuji",
            placeholder: "uuid",
          },
          acknowledgeNewFingerprint: {
            label: "Konfirmasi sidik jari",
            description: "Konfirmasi sidik jari host yang baru",
            placeholder: "false",
          },
        },
        response: {
          ok: { title: "Berhasil" },
          latencyMs: { title: "Latensi (ms)" },
          fingerprint: { title: "Sidik jari" },
          fingerprintChanged: { title: "Sidik jari berubah" },
        },
        success: {
          title: "Koneksi berhasil",
          description: "Uji koneksi SSH berhasil",
        },
        errors: {
          validation: {
            title: "Kesalahan validasi",
            description: "Parameter pengujian tidak valid",
          },
          unauthorized: {
            title: "Belum masuk",
            description: "Autentikasi diperlukan",
          },
          forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
          server: {
            title: "Kesalahan server",
            description: "Pengujian koneksi gagal",
          },
          notFound: {
            title: "Koneksi tidak ditemukan",
            description: "Koneksi SSH tidak ditemukan",
          },
          unknown: {
            title: "Kesalahan tidak diketahui",
            description: "Terjadi kesalahan yang tidak terduga",
          },
          unsavedChanges: {
            title: "Perubahan belum disimpan",
            description: "Terdeteksi perubahan yang belum disimpan",
          },
          conflict: { title: "Konflik", description: "Terjadi konflik" },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi kesalahan jaringan",
          },
        },
      },
    },
  },
};
