import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pengguna",
  auth: {
    category: "Autentikasi",
    search: {
      tag: "Autentikasi",
    },
    authClient: {
      errors: {
        status_save_failed: "Gagal menyimpan status autentikasi",
        status_remove_failed: "Gagal menghapus status autentikasi",
        status_check_failed: "Gagal memeriksa status autentikasi",
        token_save_failed: "Gagal menyimpan token autentikasi",
        token_get_failed: "Gagal mengambil token autentikasi",
        token_remove_failed: "Gagal menghapus token autentikasi",
      },
    },
    debug: {
      getAuthMinimalUserNext: {
        start: "getAuthMinimalUserNext: Memeriksa autentikasi terlebih dahulu",
        result: "getAuthMinimalUserNext: Hasil getCurrentUserNext",
        authenticated:
          "getAuthMinimalUserNext: Pengguna terautentikasi, mengambil leadId",
        returningAuth:
          "getAuthMinimalUserNext: Mengembalikan pengguna terautentikasi",
        notAuthenticated:
          "getAuthMinimalUserNext: Pengguna belum terautentikasi, mengembalikan pengguna publik",
      },
      signingJwt: "Menandatangani JWT",
      jwtSignedSuccessfully: "JWT berhasil ditandatangani",
      errorSigningJwt: "Gagal menandatangani JWT",
      verifyingJwt: "Memverifikasi JWT",
      invalidTokenPayload: "Payload token tidak valid",
      jwtVerifiedSuccessfully: "JWT berhasil diverifikasi",
      errorVerifyingJwt: "Gagal memverifikasi JWT",
      userIdNotExistsInDb: "ID pengguna tidak ditemukan di database",
      sessionNotFound: "Sesi tidak ditemukan",
      sessionExpired: "Sesi kedaluwarsa",
      errorValidatingUserSession: "Gagal memvalidasi sesi pengguna",
      errorGettingUserRoles: "Gagal mengambil peran pengguna",
      errorCheckingUserAuth: "Gagal memeriksa autentikasi pengguna",
      authenticatingCliUserWithPayload:
        "Mengautentikasi pengguna CLI dengan payload",
      errorAuthenticatingCliUserWithPayload:
        "Gagal mengautentikasi pengguna CLI dengan payload",
      creatingCliToken: "Membuat token CLI",
      errorCreatingCliToken: "Gagal membuat token CLI",
      validatingCliToken: "Memvalidasi token CLI",
      errorValidatingCliToken: "Gagal memvalidasi token CLI",
      gettingCurrentUserFromNextjs: "Mengambil pengguna saat ini dari Next.js",
      errorGettingAuthUserForNextjs:
        "Gagal mengambil pengguna autentikasi untuk Next.js",
      settingNextjsAuthCookies: "Mengatur cookie autentikasi Next.js",
      clearingNextjsAuthCookies: "Menghapus cookie autentikasi Next.js",
      gettingCurrentUserFromToken: "Mengambil pengguna saat ini dari token",
      errorGettingCurrentUserFromCli:
        "Gagal mengambil pengguna saat ini dari CLI",
      errorGettingAuthUserForCli:
        "Gagal mengambil pengguna autentikasi untuk CLI",
      errorGettingUserRolesForCli: "Gagal mengambil peran pengguna untuk CLI",
      tokenFromAuthHeader: "Token dari header autentikasi",
      tokenFromCookie: "Token dari cookie",
      noTokenFound: "Token tidak ditemukan",
      errorExtractingToken: "Gagal mengekstrak token",
      errorParsingCookies: "Gagal memproses cookie",
    },
    errors: {
      token_generation_failed: "Gagal membuat token autentikasi",
      invalid_session: "Sesi tidak valid atau sudah kedaluwarsa",
      missing_request_context: "Konteks permintaan tidak ditemukan",
      missing_locale: "Parameter lokal tidak ada dalam permintaan",
      unsupported_platform: "Platform tidak didukung",
      session_retrieval_failed: "Gagal mengambil sesi",
      missing_token: "Token autentikasi tidak ditemukan",
      invalid_token_signature: "Tanda tangan token tidak valid",
      jwt_payload_missing_id: "Payload JWT tidak memiliki ID pengguna",
      cookie_set_failed: "Gagal mengatur cookie autentikasi",
      cookie_clear_failed: "Gagal menghapus cookie autentikasi",
      publicPayloadNotSupported:
        "Payload JWT publik tidak didukung untuk autentikasi CLI",
      jwt_signing_failed: "Gagal menandatangani token JWT",
      authentication_failed: "Autentikasi gagal",
      user_not_authenticated: "Pengguna belum terautentikasi",
      publicUserNotAllowed:
        "Pengguna publik tidak diizinkan mengakses endpoint ini",
      validation_failed: "Validasi gagal",
      failed_to_create_lead: "Gagal membuat data lead",
      native: {
        unsupported: "Metode autentikasi ini tidak didukung di React Native",
        storage_failed: "Gagal menyimpan data autentikasi",
        clear_failed: "Gagal menghapus data autentikasi",
      },
      not_implemented_native: "Fitur ini belum tersedia untuk React Native",
      unknownError: "Terjadi kesalahan tidak dikenal saat autentikasi",
    },
    post: {
      title: "Autentikasi",
      description: "Endpoint autentikasi",
      form: {
        title: "Konfigurasi autentikasi",
        description: "Atur parameter autentikasi",
      },
      response: {
        title: "Respons",
        description: "Data respons autentikasi",
      },
      errors: {
        unauthorized: {
          title: "Belum terautentikasi",
          description: "Autentikasi diperlukan",
        },
        validation: {
          title: "Kesalahan validasi",
          description: "Parameter permintaan tidak valid",
        },
        missing_locale: {
          title: "Lokal tidak ditemukan",
          description: "Parameter lokal wajib diisi",
        },
        server: {
          title: "Kesalahan server",
          description: "Terjadi kesalahan internal pada server",
        },
        unknown: {
          title: "Kesalahan tidak dikenal",
          description: "Terjadi kesalahan yang tidak diketahui",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Terjadi gangguan jaringan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak memiliki izin akses",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Sumber daya tidak ditemukan",
        },
        conflict: {
          title: "Konflik data",
          description: "Terjadi konflik data",
        },
        token_generation_failed: {
          title: "Gagal membuat token",
          description: "Gagal membuat token autentikasi",
        },
        invalid_session: {
          title: "Sesi tidak valid",
          description: "Sesi tidak valid atau sudah kedaluwarsa",
        },
        missing_request_context: {
          title: "Konteks permintaan tidak ada",
          description: "Konteks permintaan tidak ditemukan",
        },
        unsupported_platform: {
          title: "Platform tidak didukung",
          description: "Platform ini tidak didukung",
        },
        session_retrieval_failed: {
          title: "Gagal mengambil sesi",
          description: "Gagal mengambil data sesi",
        },
        missing_token: {
          title: "Token tidak ditemukan",
          description: "Token autentikasi tidak ada",
        },
        invalid_token_signature: {
          title: "Tanda tangan token tidak valid",
          description: "Tanda tangan token tidak valid",
        },
        jwt_payload_missing_id: {
          title: "Payload JWT tanpa ID",
          description: "Payload JWT tidak memiliki ID pengguna",
        },
        cookie_set_failed: {
          title: "Gagal mengatur cookie",
          description: "Gagal mengatur cookie autentikasi",
        },
        cookie_clear_failed: {
          title: "Gagal menghapus cookie",
          description: "Gagal menghapus cookie autentikasi",
        },
      },
      success: {
        title: "Berhasil",
        description: "Operasi berhasil diselesaikan",
      },
    },
    check: {
      get: {
        title: "Periksa autentikasi",
        description: "Periksa status autentikasi saat ini",
        response: {
          title: "Status autentikasi",
          description: "Status autentikasi saat ini",
          authenticated: "Terautentikasi",
          tokenValid: "Token valid",
        },
      },
    },
    enums: {
      webSocketErrorCode: {
        unauthorized: "Belum terautentikasi",
        forbidden: "Akses ditolak",
        invalidToken: "Token tidak valid",
        tokenExpired: "Token kedaluwarsa",
        serverError: "Kesalahan server",
      },
    },
  },
  private: {
    logout: {
      title: "Keluar pengguna",
      description: "Mengeluarkan pengguna saat ini dan mengakhiri sesinya",
      category: "Manajemen pengguna",
      tag: "keluar",
      logoutButton: "Keluar",
      loggingOut: "Sedang keluar...",
      response: {
        title: "Respons keluar",
        description: "Respons yang menandakan berhasil keluar",
        success: "Berhasil",
        message: "Pesan",
        sessionsCleaned: "Sesi dibersihkan",
        nextSteps: "Langkah berikutnya yang disarankan setelah keluar",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Permintaan keluar berisi data yang tidak valid",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Anda harus masuk terlebih dahulu untuk keluar",
        },
        internal: {
          title: "Kesalahan internal server",
          description: "Terjadi kesalahan internal saat proses keluar",
        },
        unknown: {
          title: "Kesalahan tidak dikenal",
          description: "Terjadi kesalahan tak terduga saat keluar",
        },
        session_deletion_failed: {
          title: "Gagal menghapus sesi",
          description: "Gagal menghapus sesi pengguna",
        },
        conflict: {
          title: "Konflik saat keluar",
          description: "Terjadi konflik saat proses keluar",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Tindakan keluar tidak diizinkan",
        },
        network_error: {
          title: "Kesalahan jaringan",
          description: "Terjadi gangguan jaringan saat keluar",
        },
        not_found: {
          title: "Tidak ditemukan",
          description: "Sesi tidak ditemukan",
        },
        server_error: {
          title: "Kesalahan server",
          description: "Terjadi kesalahan internal server saat keluar",
        },
        unsaved_changes: {
          title: "Perubahan belum disimpan",
          description: "Masih ada perubahan yang belum disimpan",
        },
        invalid_user: {
          title: "Pengguna tidak valid",
          description: "Pengguna tidak valid atau tidak ditemukan",
        },
      },
      success: {
        title: "Berhasil keluar",
        description: "Anda telah berhasil keluar dari akun",
        message: "Pengguna berhasil keluar",
      },
    },
    me: {
      // Main user profile routes
      get: {
        title: "Ambil profil pengguna",
        description: "Ambil informasi profil pengguna saat ini",
        response: {
          title: "Respons profil pengguna",
          description: "Data profil pengguna saat ini",
          id: "ID pengguna",
          leadId: "ID lead",
          isPublic: "Profil publik",
          email: "Alamat email",
          privateName: "Nama pribadi",
          publicName: "Nama publik",
          locale: "Bahasa & wilayah",
          isActive: "Status aktif",
          emailVerified: "Email terverifikasi",
          requireTwoFactor: "Wajib autentikasi dua faktor",
          marketingConsent: "Persetujuan pemasaran",
          userRoles: "Peran pengguna",
          createdAt: "Dibuat pada",
          updatedAt: "Diperbarui pada",
          stripeCustomerId: "ID pelanggan Stripe",
          bio: "Bio",
          websiteUrl: "Situs web",
          twitterUrl: "X / Twitter",
          youtubeUrl: "YouTube",
          instagramUrl: "Instagram",
          tiktokUrl: "TikTok",
          githubUrl: "GitHub",
          facebookUrl: "Facebook",
          discordUrl: "Discord",
          tribeUrl: "Tribe",
          rumbleUrl: "Rumble",
          odyseeUrl: "Odysee",
          nostrUrl: "Nostr",
          gabUrl: "Gab",
          creatorSlug: "Slug profil",
          creatorAccentColor: "Warna aksen",
          creatorHeaderImageUrl: "Gambar header",
          avatarUrl: "Avatar",
          user: {
            title: "Informasi pengguna",
            description: "Detail profil pengguna",
          },
        },
        errors: {
          validation: {
            title: "Kesalahan validasi",
            description: "Parameter permintaan tidak valid",
          },
          unauthorized: {
            title: "Belum terautentikasi",
            description: "Autentikasi diperlukan",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Anda tidak memiliki izin akses",
          },
          notFound: {
            title: "Tidak ditemukan",
            description: "Profil pengguna tidak ditemukan",
          },
          conflict: {
            title: "Konflik data",
            description: "Terjadi konflik data",
          },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi gangguan jaringan",
          },
          unsavedChanges: {
            title: "Perubahan belum disimpan",
            description: "Masih ada perubahan yang belum disimpan",
          },
          internal: {
            title: "Kesalahan internal",
            description: "Terjadi kesalahan internal pada server",
          },
          unknown: {
            title: "Kesalahan tidak dikenal",
            description: "Terjadi kesalahan yang tidak diketahui",
          },
        },
        success: {
          title: "Berhasil",
          description: "Profil berhasil dimuat",
        },
      },
      update: {
        title: "Perbarui profil pengguna",
        description: "Perbarui informasi profil pengguna saat ini",
        groups: {
          basicInfo: {
            title: "Informasi dasar",
            description: "Perbarui informasi dasar profil Anda",
          },
          profileDetails: {
            title: "Detail profil",
            description: "Kelola detail dan pengaturan profil Anda",
          },
          privacySettings: {
            title: "Pengaturan privasi",
            description:
              "Atur siapa saja yang bisa melihat informasi profil Anda",
          },
          profileInfo: {
            title: "Profil kreator",
            description:
              "Bio, tautan sosial, dan tampilan untuk halaman skill Anda",
          },
        },
        fields: {
          email: {
            label: "Alamat email",
            description: "Alamat email Anda",
            placeholder: "Masukkan alamat email",
            help: "Alamat email digunakan untuk notifikasi akun dan komunikasi",
            validation: {
              invalid: "Masukkan alamat email yang valid",
            },
          },
          privateName: {
            label: "Nama pribadi",
            description: "Nama internal atau pribadi Anda",
            placeholder: "Masukkan nama pribadi",
            help: "Nama pribadi digunakan untuk keperluan internal dan percakapan pribadi",
            validation: {
              minLength: "Nama pribadi minimal 2 karakter",
              maxLength: "Nama pribadi maksimal 50 karakter",
            },
          },
          publicName: {
            label: "Nama publik",
            description: "Nama tampilan publik Anda",
            placeholder: "Masukkan nama publik",
            help: "Nama publik akan terlihat oleh pengguna lain",
            validation: {
              minLength: "Nama publik minimal 2 karakter",
              maxLength: "Nama publik maksimal 50 karakter",
            },
          },
          imageUrl: {
            label: "Foto profil",
            description: "URL foto profil Anda",
            placeholder: "Masukkan URL gambar",
            help: "Masukkan URL gambar yang akan ditampilkan sebagai foto profil Anda",
            validation: {
              invalid: "Masukkan URL gambar yang valid",
            },
          },
          company: {
            label: "Perusahaan",
            description: "Nama perusahaan Anda",
            placeholder: "Masukkan nama perusahaan",
            help: "Nama perusahaan akan ditampilkan di profil Anda",
            validation: {
              maxLength: "Nama perusahaan maksimal 100 karakter",
            },
          },
          visibility: {
            label: "Visibilitas profil",
            description: "Siapa saja yang bisa melihat profil Anda",
            placeholder: "Pilih pengaturan visibilitas",
            help: "Pilih siapa yang bisa melihat profil Anda: publik (semua orang), pribadi (hanya Anda), atau hanya kontak",
          },
          marketingConsent: {
            label: "Langganan newsletter",
            description:
              "Kabar berkala soal model dan fitur baru. Tanpa spam, hanya yang penting.",
            placeholder: "Aktifkan email pemasaran",
            help: "Pilih apakah Anda ingin menerima email pemasaran dan info promo",
          },
          bio: {
            label: "Bio",
            description: "Perkenalan singkat tentang Anda",
            placeholder: "Ceritakan sedikit tentang Anda...",
            help: "Tulis deskripsi singkat tentang Anda yang akan tampil di profil",
            validation: {
              maxLength: "Bio maksimal 500 karakter",
            },
          },
          websiteUrl: {
            label: "Situs web",
            description: "Situs web pribadi atau bisnis Anda",
            placeholder: "https://yoursite.com",
          },
          twitterUrl: {
            label: "X / Twitter",
            description: "URL profil X (Twitter) Anda",
            placeholder: "https://x.com/yourhandle",
          },
          youtubeUrl: {
            label: "YouTube",
            description: "URL kanal YouTube Anda",
            placeholder: "https://youtube.com/@yourchannel",
          },
          instagramUrl: {
            label: "Instagram",
            description: "URL profil Instagram Anda",
            placeholder: "https://instagram.com/yourhandle",
          },
          tiktokUrl: {
            label: "TikTok",
            description: "URL profil TikTok Anda",
            placeholder: "https://tiktok.com/@yourhandle",
          },
          githubUrl: {
            label: "GitHub",
            description: "URL profil GitHub Anda",
            placeholder: "https://github.com/yourusername",
          },
          facebookUrl: {
            label: "Facebook",
            description: "URL halaman atau profil Facebook Anda",
            placeholder: "https://facebook.com/yourpage",
          },
          discordUrl: {
            label: "Discord",
            description: "Tautan server atau profil Discord Anda",
            placeholder: "https://discord.gg/yourserver",
          },
          tribeUrl: {
            label: "Tribe",
            description: "URL komunitas Tribe Anda",
            placeholder: "https://yourcommunity.tribe.so",
          },
          rumbleUrl: {
            label: "Rumble",
            description: "URL kanal Rumble Anda",
            placeholder: "https://rumble.com/c/yourchannel",
          },
          odyseeUrl: {
            label: "Odysee",
            description: "URL kanal Odysee Anda",
            placeholder: "https://odysee.com/@yourchannel",
          },
          nostrUrl: {
            label: "Nostr",
            description: "Profil Nostr atau alamat npub Anda",
            placeholder: "https://primal.net/p/npub1...",
          },
          gabUrl: {
            label: "Gab",
            description: "URL profil Gab Anda",
            placeholder: "https://gab.com/yourhandle",
          },
          creatorSlug: {
            label: "URL profil",
            description: "Slug profil kustom yang tampil di tautan publik Anda",
            placeholder: "jane-doe",
            validation: {
              invalid: "Hanya boleh huruf kecil, angka, dan tanda hubung",
            },
          },
          creatorAccentColor: {
            label: "Warna aksen",
            description:
              "Kode warna hex untuk tampilan halaman skill Anda (opsional)",
            placeholder: "#7c3aed",
          },
          creatorHeaderImageUrl: {
            label: "Gambar header",
            description:
              "URL gambar banner untuk bagian atas halaman skill Anda",
            placeholder: "https://yoursite.com/banner.jpg",
          },
        },
        response: {
          title: "Profil diperbarui",
          description: "Informasi profil terbaru Anda",
          success: "Pembaruan berhasil",
          message: "Profil Anda berhasil diperbarui",
          id: "ID pengguna",
          leadId: "ID lead",
          isPublic: "Profil publik",
          email: "Alamat email",
          privateName: "Nama pribadi",
          publicName: "Nama publik",
          locale: "Bahasa & wilayah",
          isActive: "Status aktif",
          emailVerified: "Email terverifikasi",
          requireTwoFactor: "Wajib autentikasi dua faktor",
          marketingConsent: "Persetujuan pemasaran",
          userRoles: "Peran pengguna",
          createdAt: "Dibuat pada",
          updatedAt: "Diperbarui pada",
          stripeCustomerId: "ID pelanggan Stripe",
          bio: "Bio",
          websiteUrl: "Situs web",
          twitterUrl: "X / Twitter",
          youtubeUrl: "YouTube",
          instagramUrl: "Instagram",
          tiktokUrl: "TikTok",
          githubUrl: "GitHub",
          facebookUrl: "Facebook",
          discordUrl: "Discord",
          tribeUrl: "Tribe",
          rumbleUrl: "Rumble",
          odyseeUrl: "Odysee",
          nostrUrl: "Nostr",
          gabUrl: "Gab",
          creatorSlug: "Slug profil",
          creatorAccentColor: "Warna aksen",
          creatorHeaderImageUrl: "Gambar header",
          user: "Informasi pengguna terbaru",
          changesSummary: {
            title: "Ringkasan perubahan",
            description: "Ringkasan perubahan pada profil Anda",
            totalChanges: "Total perubahan",
            changedFields: "Kolom yang diubah",
            verificationRequired: "Perlu verifikasi",
            lastUpdated: "Terakhir diperbarui",
          },
          nextSteps: "Langkah berikutnya",
        },
        errors: {
          validation: {
            title: "Kesalahan validasi",
            description: "Parameter permintaan tidak valid",
          },
          unauthorized: {
            title: "Belum terautentikasi",
            description: "Autentikasi diperlukan",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Anda tidak memiliki izin akses",
          },
          notFound: {
            title: "Tidak ditemukan",
            description: "Profil pengguna tidak ditemukan",
          },
          conflict: {
            title: "Konflik data",
            description: "Terjadi konflik data",
          },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi gangguan jaringan",
          },
          unsavedChanges: {
            title: "Perubahan belum disimpan",
            description: "Masih ada perubahan yang belum disimpan",
          },
          internal: {
            title: "Kesalahan internal",
            description: "Terjadi kesalahan internal pada server",
          },
          unknown: {
            title: "Kesalahan tidak dikenal",
            description: "Terjadi kesalahan yang tidak diketahui",
          },
        },
        success: {
          title: "Berhasil",
          description: "Profil berhasil diperbarui",
          nextSteps: "Langkah yang disarankan setelah memperbarui profil",
        },
      },
      delete: {
        title: "Hapus akun pengguna",
        description: "Hapus akun pengguna Anda secara permanen",
        response: {
          title: "Status penghapusan",
          description: "Konfirmasi penghapusan akun",
        },
        errors: {
          validation: {
            title: "Kesalahan validasi",
            description: "Parameter permintaan tidak valid",
          },
          unauthorized: {
            title: "Belum terautentikasi",
            description: "Autentikasi diperlukan",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Anda tidak memiliki izin akses",
          },
          notFound: {
            title: "Tidak ditemukan",
            description: "Akun pengguna tidak ditemukan",
          },
          conflict: {
            title: "Konflik data",
            description: "Terjadi konflik data",
          },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi gangguan jaringan",
          },
          unsavedChanges: {
            title: "Perubahan belum disimpan",
            description: "Masih ada perubahan yang belum disimpan",
          },
          internal: {
            title: "Kesalahan internal",
            description: "Terjadi kesalahan internal pada server",
          },
          unknown: {
            title: "Kesalahan tidak dikenal",
            description: "Terjadi kesalahan yang tidak diketahui",
          },
        },
        success: {
          title: "Berhasil",
          description: "Akun berhasil dihapus",
        },
      },
      put: {
        response: {
          changedFields: {
            item: "Kolom yang diubah",
          },
        },
      },
      category: "Profil pengguna",
      tag: "Profil pengguna",
      tags: {
        profile: "profil",
        user: "pengguna",
        account: "akun",
      },

      widget: {
        save: "Simpan profil",
        saving: "Menyimpan...",
        editProfile: "Edit profil",
        cancelEdit: "Batal",
        memberSince: "Bergabung sejak",
        profileCard: {
          title: "Profil kreator",
          description: "Identitas publik Anda di seluruh platform",
        },
        socialCard: {
          title: "Tautan sosial",
          description: "Hubungkan platform Anda",
        },
        emailCard: {
          title: "Daftar email Anda",
          description:
            "Pengunjung halaman skill dan profil kreator Anda bisa langsung berlangganan. Daftar email sepenuhnya milik Anda, tanpa perantara platform.",
        },
        previewCard: {
          title: "Profil publik Anda",
          description: "Tampilan profil Anda di mata orang lain",
        },
        noPreview: "Lengkapi profil Anda untuk melihat pratinjau",
        noSocials: "Belum ada tautan sosial yang ditambahkan",
        viewPublicProfile: "Lihat profil publik",
        profileUrl: "Tautan Anda",
        slugWarning:
          "Mengubah URL ini akan membuat tautan lama ke profil Anda tidak berfungsi.",
        bioPreview: "Pratinjau",
        bioEdit: "Edit",
        skills: {
          title: "Skill saya",
          chat: "Mulai chat",
          add: "Tambahkan ke koleksi",
          public: "Komunitas",
          showLess: "Tampilkan lebih sedikit",
        },
        deleteAccount: {
          dangerZone: "Zona bahaya",
          button: "Hapus akun",
          confirmTitle: "Hapus akun secara permanen",
          confirmDescription:
            "Akun dan seluruh data terkait akan dihapus permanen. Tidak bisa dipulihkan atau dibatalkan.",
          confirmLabel: 'Ketik "DELETE" untuk konfirmasi',
          confirmPlaceholder: "DELETE",
          confirmButton: "Hapus akun saya selamanya",
          cancelButton: "Batal",
          whatGetsDeleted: "Yang akan dihapus:",
          items: {
            profile: "Profil dan seluruh pengaturan Anda",
            chats: "Seluruh riwayat chat dan percakapan",
            skills: "Seluruh skill kustom dan konfigurasinya",
            files: "Seluruh file dan memori Cortex",
            subscriptions: "Langganan aktif",
            credits: "Semua sisa kredit",
          },
          deleting: "Menghapus...",
          success: "Akun dihapus. Mengalihkan...",
        },
      },

      // Sub-routes
      avatar: {
        category: "Profil pengguna",

        tag: "avatar",
        errors: {
          user_not_found: "Pengguna tidak ditemukan",
          failed_to_upload_avatar: "Gagal mengunggah avatar",
          failed_to_delete_avatar: "Gagal menghapus avatar",
          invalid_file_type: "Format file tidak valid",
          file_too_large: "Ukuran file terlalu besar",
        },
        debug: {
          uploadingUserAvatar: "Mengunggah avatar pengguna",
          errorUploadingUserAvatar: "Gagal mengunggah avatar pengguna",
          deletingUserAvatar: "Menghapus avatar pengguna",
          errorDeletingUserAvatar: "Gagal menghapus avatar pengguna",
        },
        success: {
          uploaded: "Avatar berhasil diunggah",
          deleted: "Avatar berhasil dihapus",
          nextSteps: {
            visible: "Avatar Anda sekarang tampil di profil",
            update: "Anda dapat menggantinya kapan saja dari pengaturan profil",
            default: "Profil Anda sekarang menampilkan avatar bawaan",
            uploadNew:
              "Anda dapat mengunggah avatar baru kapan saja dari pengaturan profil",
          },
        },
        upload: {
          title: "Unggah avatar",
          description: "Unggah gambar avatar untuk profil Anda",
          groups: {
            fileUpload: {
              title: "Unggah file",
              description: "Pilih lalu unggah gambar avatar Anda",
            },
          },
          fields: {
            file: {
              label: "Gambar avatar",
              description: "Pilih file gambar untuk avatar profil Anda",
              placeholder: "Pilih file gambar...",
              help: "Unggah file gambar (JPG, PNG, GIF) maksimal 5 MB",
              validation: {
                maxSize: "Ukuran file maksimal 5 MB",
                imageOnly: "Hanya file gambar yang diizinkan",
                unsupportedFormat:
                  "Format gambar tidak didukung. Gunakan JPEG, PNG, WebP, atau GIF.",
              },
            },
          },
          response: {
            title: "Respons unggah",
            label: "Hasil unggah",
            description: "Respons unggah avatar",
            success: "Unggah berhasil",
            message: "Avatar Anda berhasil diunggah",
            avatarUrl: "URL avatar",
            uploadTime: "Waktu unggah",
            nextSteps: {
              item: "Langkah berikutnya",
            },
          },
          errors: {
            validation: {
              title: "Kesalahan validasi",
              description: "File yang diunggah tidak valid atau rusak",
            },
            unauthorized: {
              title: "Belum masuk",
              description:
                "Anda harus masuk terlebih dahulu untuk mengunggah avatar",
            },
            server: {
              title: "Kesalahan server",
              description: "Gagal memproses unggahan avatar",
            },
            internal: {
              title: "Kesalahan internal",
              description: "Terjadi kesalahan internal pada server",
            },
            unknown: {
              title: "Kesalahan tidak dikenal",
              description: "Terjadi kesalahan tak terduga saat mengunggah",
            },
            network: {
              title: "Kesalahan jaringan",
              description: "Terjadi gangguan jaringan saat mengunggah",
            },
            forbidden: {
              title: "Akses ditolak",
              description: "Anda tidak memiliki izin untuk mengunggah avatar",
            },
            notFound: {
              title: "Tidak ditemukan",
              description: "Sumber daya yang diminta tidak ditemukan",
            },
            unsaved: {
              title: "Perubahan belum disimpan",
              description: "Masih ada perubahan yang belum disimpan",
            },
            conflict: {
              title: "Konflik",
              description: "Terjadi konflik saat proses unggah",
            },
          },
          success: {
            title: "Avatar diunggah",
            description: "Avatar profil Anda berhasil diunggah",
          },
        },
        delete: {
          title: "Hapus avatar",
          description: "Hapus avatar profil saat ini",
          response: {
            title: "Respons penghapusan",
            label: "Hasil penghapusan",
            description: "Respons penghapusan avatar",
            success: "Penghapusan berhasil",
            message: "Avatar Anda berhasil dihapus",
            nextSteps: {
              item: "Langkah berikutnya",
            },
          },
          errors: {
            validation: {
              title: "Kesalahan validasi",
              description: "Permintaan penghapusan avatar tidak valid",
            },
            unauthorized: {
              title: "Belum masuk",
              description:
                "Anda harus masuk terlebih dahulu untuk menghapus avatar",
            },
            server: {
              title: "Kesalahan server",
              description: "Gagal menghapus avatar",
            },
            internal: {
              title: "Kesalahan internal",
              description: "Terjadi kesalahan internal pada server",
            },
            unknown: {
              title: "Kesalahan tidak dikenal",
              description: "Terjadi kesalahan tak terduga saat menghapus",
            },
            network: {
              title: "Kesalahan jaringan",
              description: "Terjadi gangguan jaringan saat menghapus",
            },
            forbidden: {
              title: "Akses ditolak",
              description:
                "Anda tidak memiliki izin untuk menghapus avatar ini",
            },
            notFound: {
              title: "Tidak ditemukan",
              description: "Avatar yang akan dihapus tidak ditemukan",
            },
            unsaved: {
              title: "Perubahan belum disimpan",
              description: "Masih ada perubahan yang belum disimpan",
            },
            conflict: {
              title: "Konflik",
              description: "Terjadi konflik saat proses penghapusan",
            },
          },
          success: {
            title: "Avatar dihapus",
            description: "Avatar profil Anda berhasil dihapus",
          },
        },
      },
      password: {
        category: "Profil pengguna",

        title: "Ubah kata sandi",
        description: "Perbarui kata sandi akun Anda dengan aman",
        tag: "ubah-kata-sandi",
        debug: {
          updatingPassword: "Memperbarui kata sandi",
          errorUpdatingPassword: "Gagal memperbarui kata sandi",
          settingPassword: "Mengatur kata sandi",
          errorSettingPassword: "Gagal mengatur kata sandi",
        },
        groups: {
          currentCredentials: {
            title: "Kata sandi saat ini",
            description: "Verifikasi kata sandi saat ini untuk melanjutkan",
          },
          newCredentials: {
            title: "Kata sandi baru",
            description: "Pilih kata sandi baru yang kuat untuk akun Anda",
          },
        },
        currentPassword: {
          label: "Kata sandi saat ini",
          description: "Masukkan kata sandi Anda saat ini",
          placeholder: "Masukkan kata sandi saat ini",
          help: "Masukkan kata sandi saat ini untuk memverifikasi identitas Anda sebelum mengubahnya",
        },
        newPassword: {
          label: "Kata sandi baru",
          description: "Masukkan kata sandi baru (minimal 8 karakter)",
          placeholder: "Masukkan kata sandi baru",
          help: "Pilih kata sandi kuat minimal 8 karakter dengan kombinasi huruf, angka, dan simbol",
        },
        confirmPassword: {
          label: "Konfirmasi kata sandi",
          description: "Konfirmasi kata sandi baru Anda",
          placeholder: "Konfirmasi kata sandi baru",
          help: "Ketik ulang kata sandi baru untuk memastikan tidak ada salah ketik",
        },
        twoFactorCode: {
          label: "Kode dua faktor",
          description: "Masukkan kode autentikasi dua faktor jika aktif",
          placeholder: "Masukkan kode 2FA",
        },
        response: {
          title: "Respons ubah kata sandi",
          description: "Respons untuk operasi perubahan kata sandi",
          success: "Kata sandi diubah",
          message: "Pesan status",
          securityTip: "Tips keamanan",
          nextSteps: {
            item: "Langkah berikutnya",
          },
        },
        validation: {
          currentPassword: {
            minLength: "Kata sandi saat ini minimal 8 karakter",
          },
          newPassword: {
            minLength: "Kata sandi baru minimal 8 karakter",
          },
          confirmPassword: {
            minLength: "Konfirmasi kata sandi minimal 8 karakter",
          },
          passwords: {
            mismatch: "Kata sandi tidak cocok",
          },
        },
        errors: {
          passwords_do_not_match: "Kata sandi tidak cocok",
          user_not_found: "Pengguna tidak ditemukan",
          incorrect_password: "Kata sandi salah",
          update_failed: "Gagal memperbarui kata sandi",
          token_creation_failed: "Gagal membuat token kata sandi",
          two_factor_code_required: "Kode autentikasi dua faktor diperlukan",
          invalid_two_factor_code: "Kode autentikasi dua faktor tidak valid",
          invalid_request: {
            title: "Permintaan tidak valid",
            description: "Permintaan perubahan kata sandi tidak valid",
          },
          validation: {
            title: "Kesalahan validasi",
            description: "Periksa kembali isian Anda lalu coba lagi",
          },
          unauthorized: {
            title: "Belum masuk",
            description:
              "Anda harus masuk terlebih dahulu untuk mengubah kata sandi",
          },
          server: {
            title: "Kesalahan server",
            description: "Gagal memperbarui kata sandi karena kesalahan server",
          },
          unknown: {
            title: "Kesalahan tidak dikenal",
            description:
              "Terjadi kesalahan tak terduga saat memperbarui kata sandi",
          },
          network: {
            title: "Kesalahan jaringan",
            description: "Koneksi jaringan gagal",
          },
          forbidden: {
            title: "Akses ditolak",
            description:
              "Anda tidak memiliki izin untuk melakukan tindakan ini",
          },
          notFound: {
            title: "Pengguna tidak ditemukan",
            description: "Akun pengguna tidak ditemukan",
          },
          unsavedChanges: {
            title: "Perubahan belum disimpan",
            description: "Ada perubahan belum disimpan yang akan hilang",
          },
          conflict: {
            title: "Konflik data",
            description: "Terjadi konflik saat memperbarui kata sandi",
          },
        },
        success: {
          updated: "Kata sandi berhasil diperbarui",
          securityTip: "Untuk keamanan ekstra, aktifkan autentikasi dua faktor",
          nextSteps: {
            logoutOther: "Semua sesi lain telah dikeluarkan demi keamanan",
            enable2fa:
              "Pertimbangkan mengaktifkan autentikasi dua faktor untuk perlindungan tambahan",
          },
          title: "Kata sandi diperbarui",
          description: "Kata sandi Anda berhasil diperbarui",
        },
        update: {
          success: {
            title: "Kata sandi diperbarui",
            description: "Kata sandi Anda berhasil diperbarui",
          },
          errors: {
            unknown: {
              title: "Kesalahan tidak dikenal",
              description:
                "Terjadi kesalahan tak terduga saat memperbarui kata sandi",
            },
          },
        },
      },
      addresses: {
        category: "Alamat pengguna",
        tag: "alamat",

        list: {
          title: "Alamat saya",
          description: "Daftar alamat tersimpan Anda",
          response: {
            addresses: "Alamat",
          },
          widget: {
            addAddress: "Tambah alamat",
            edit: "Edit",
            delete: "Hapus",
            billing: "Penagihan",
            delivery: "Pengiriman",
            empty: "Belum ada alamat tersimpan",
          },
          errors: {
            validation: {
              title: "Kesalahan validasi",
              description: "Permintaan tidak valid",
            },
            unauthorized: {
              title: "Belum terautentikasi",
              description: "Autentikasi diperlukan",
            },
            forbidden: {
              title: "Akses ditolak",
              description: "Anda tidak memiliki izin akses",
            },
            notFound: {
              title: "Tidak ditemukan",
              description: "Alamat tidak ditemukan",
            },
            conflict: { title: "Konflik", description: "Konflik data" },
            network: {
              title: "Kesalahan jaringan",
              description: "Terjadi gangguan jaringan",
            },
            unsavedChanges: {
              title: "Perubahan belum disimpan",
              description: "Masih ada perubahan yang belum disimpan",
            },
            internal: {
              title: "Kesalahan server",
              description: "Kesalahan internal server",
            },
            unknown: {
              title: "Kesalahan tidak dikenal",
              description: "Terjadi kesalahan yang tidak diketahui",
            },
          },
          success: {
            title: "Berhasil",
            description: "Daftar alamat berhasil dimuat",
          },
        },

        create: {
          title: "Tambah alamat",
          description: "Simpan alamat baru ke akun Anda",
          fields: {
            label: {
              label: "Label",
              description: "Beri nama alamat ini (mis. Rumah, Kantor)",
              placeholder: "Rumah",
            },
            fullName: {
              label: "Nama lengkap",
              description: "Nama kontak untuk alamat ini",
              placeholder: "Jane Doe",
            },
            company: {
              label: "Perusahaan",
              description: "Nama perusahaan (opsional)",
              placeholder: "Acme Corp",
            },
            phone: {
              label: "Telepon",
              description: "Nomor telepon kontak",
              placeholder: "+1 555 000 0000",
            },
            vatNumber: {
              label: "Nomor PPN / VAT",
              description: "Nomor registrasi PPN Uni Eropa (EU VAT)",
              placeholder: "DE123456789",
            },
            taxId: {
              label: "NPWP / ID pajak",
              description: "Nomor identitas pajak nasional",
              placeholder: "123-45-6789",
            },
            addressLine1: {
              label: "Alamat baris 1",
              description: "Nama jalan dan nomor",
              placeholder: "123 Main St",
            },
            addressLine2: {
              label: "Alamat baris 2",
              description: "Apartemen, gedung, unit (opsional)",
              placeholder: "Suite 4B",
            },
            city: { label: "Kota", description: "Kota", placeholder: "Berlin" },
            region: {
              label: "Provinsi / Wilayah",
              description: "Provinsi atau wilayah (opsional)",
              placeholder: "Bayern",
            },
            postalCode: {
              label: "Kode pos",
              description: "Kode pos",
              placeholder: "10115",
            },
            country: {
              label: "Negara",
              description: "Kode negara ISO 3166-1 alpha-2",
              placeholder: "DE",
            },
            isDefaultBilling: {
              label: "Alamat penagihan utama",
              description: "Gunakan sebagai alamat penagihan utama",
            },
            isDefaultDelivery: {
              label: "Alamat pengiriman utama",
              description: "Gunakan sebagai alamat pengiriman utama",
            },
          },
          response: {
            id: "ID alamat",
            label: "Label",
          },
          errors: {
            validation: {
              title: "Kesalahan validasi",
              description: "Periksa kolom yang wajib diisi",
            },
            unauthorized: {
              title: "Belum terautentikasi",
              description: "Autentikasi diperlukan",
            },
            forbidden: {
              title: "Akses ditolak",
              description: "Anda tidak memiliki izin akses",
            },
            notFound: {
              title: "Tidak ditemukan",
              description: "Pengguna tidak ditemukan",
            },
            conflict: { title: "Konflik", description: "Konflik data" },
            network: {
              title: "Kesalahan jaringan",
              description: "Terjadi gangguan jaringan",
            },
            unsavedChanges: {
              title: "Perubahan belum disimpan",
              description: "Masih ada perubahan yang belum disimpan",
            },
            internal: {
              title: "Kesalahan server",
              description: "Kesalahan internal server",
            },
            unknown: {
              title: "Kesalahan tidak dikenal",
              description: "Terjadi kesalahan yang tidak diketahui",
            },
          },
          success: {
            title: "Alamat disimpan",
            description: "Alamat berhasil ditambahkan ke akun Anda",
          },
          widget: {
            saved: "Alamat tersimpan.",
            backToAddresses: "Kembali ke daftar alamat",
          },
        },
      },
    },
    session: {
      enums: {
        sessionErrorReason: {
          noTokenInCookies: "Tidak ada token di cookie",
        },
      },
      errors: {
        session_not_found: "Sesi tidak ditemukan",
        session_lookup_failed: "Gagal mencari sesi",
        expired_sessions_delete_failed: "Gagal menghapus sesi yang kedaluwarsa",
        session_creation_failed: "Gagal membuat sesi",
        session_creation_database_error: "Kesalahan database saat membuat sesi",
        user_sessions_delete_failed: "Gagal menghapus sesi pengguna",
        expired: "Sesi sudah kedaluwarsa",
      },
      post: {
        title: "Sesi",
        description: "Endpoint sesi",
        form: {
          title: "Konfigurasi sesi",
          description: "Atur parameter sesi",
        },
        response: {
          title: "Respons",
          description: "Data respons sesi",
        },
        errors: {
          unauthorized: {
            title: "Belum terautentikasi",
            description: "Autentikasi diperlukan",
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
            title: "Kesalahan tidak dikenal",
            description: "Terjadi kesalahan yang tidak diketahui",
          },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi gangguan jaringan",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Anda tidak memiliki izin akses",
          },
          notFound: {
            title: "Tidak ditemukan",
            description: "Sumber daya tidak ditemukan",
          },
          conflict: {
            title: "Konflik data",
            description: "Terjadi konflik data",
          },
        },
        success: {
          title: "Berhasil",
          description: "Operasi berhasil diselesaikan",
        },
      },
    },
    sessions: {
      category: "Pengguna",

      list: {
        title: "Sesi saya",
        description: "Daftar semua sesi aktif pada akun Anda",
        tag: "Sesi",
        response: {
          sessions: "Sesi",
        },
        success: {
          title: "Sesi dimuat",
          description: "Daftar sesi aktif Anda berhasil dimuat",
        },
        errors: {
          unauthorized: {
            title: "Belum terautentikasi",
            description: "Autentikasi diperlukan",
          },
          validation: {
            title: "Kesalahan validasi",
            description: "Permintaan tidak valid",
          },
          server: {
            title: "Kesalahan server",
            description: "Kesalahan internal server",
          },
          unknown: {
            title: "Kesalahan tidak dikenal",
            description: "Terjadi kesalahan yang tidak diketahui",
          },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi gangguan jaringan",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Anda tidak memiliki izin akses",
          },
          notFound: {
            title: "Tidak ditemukan",
            description: "Sumber daya tidak ditemukan",
          },
          conflict: { title: "Konflik", description: "Konflik data" },
        },
      },
      create: {
        title: "Buat token sesi",
        description: "Buat token sesi bernama untuk akses terprogram",
        tag: "Sesi",
        form: {
          name: "Nama token",
          namePlaceholder: "mis. Bot agen saya",
        },
        response: {
          token: "Token",
          id: "ID sesi",
          name: "Nama",
          message:
            "Salin token ini sekarang. Token tidak akan ditampilkan lagi.",
        },
        success: {
          title: "Sesi dibuat",
          description: "Token sesi Anda berhasil dibuat",
        },
        errors: {
          unauthorized: {
            title: "Belum terautentikasi",
            description: "Autentikasi diperlukan",
          },
          validation: {
            title: "Kesalahan validasi",
            description: "Permintaan tidak valid",
          },
          server: {
            title: "Kesalahan server",
            description: "Kesalahan internal server",
          },
          unknown: {
            title: "Kesalahan tidak dikenal",
            description: "Terjadi kesalahan yang tidak diketahui",
          },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi gangguan jaringan",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Anda tidak memiliki izin akses",
          },
          notFound: {
            title: "Tidak ditemukan",
            description: "Sumber daya tidak ditemukan",
          },
          conflict: { title: "Konflik", description: "Konflik data" },
        },
      },
      revoke: {
        title: "Cabut sesi",
        description: "Cabut token sesi berdasarkan ID",
        tag: "Sesi",
        response: {
          message: "Sesi dicabut",
        },
        success: {
          title: "Sesi dicabut",
          description: "Sesi tersebut telah dicabut",
        },
        errors: {
          unauthorized: {
            title: "Belum terautentikasi",
            description: "Autentikasi diperlukan",
          },
          validation: {
            title: "Kesalahan validasi",
            description: "Permintaan tidak valid",
          },
          server: {
            title: "Kesalahan server",
            description: "Kesalahan internal server",
          },
          unknown: {
            title: "Kesalahan tidak dikenal",
            description: "Terjadi kesalahan yang tidak diketahui",
          },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi gangguan jaringan",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Anda tidak memiliki izin akses",
          },
          notFound: {
            title: "Tidak ditemukan",
            description: "Sesi tidak ditemukan",
          },
          conflict: { title: "Konflik", description: "Konflik data" },
        },
      },
    },
  },
  public: {
    login: {
      category: "Pengguna",
      title: "Selamat datang kembali",
      description: "Akses model AI tanpa sensor dan riwayat chat Anda.",
      tag: "Autentikasi",
      options: {
        category: "Pengguna",

        title: "Opsi masuk",
        description: "Opsi konfigurasi masuk",
        tag: "opsi-masuk",
        container: {
          title: "Konfigurasi masuk",
          description: "Atur preferensi dan opsi masuk",
        },
        fields: {
          email: {
            label: "Alamat email",
            description: "Masukkan alamat email Anda",
            placeholder: "nama@email.com",
          },
          allowPasswordAuth: {
            label: "Izinkan autentikasi kata sandi",
            description: "Aktifkan autentikasi berbasis kata sandi",
          },
          allowSocialAuth: {
            label: "Izinkan autentikasi sosial",
            description: "Aktifkan autentikasi lewat penyedia sosial",
          },
          maxAttempts: {
            label: "Batas percobaan masuk",
            description: "Jumlah maksimal percobaan masuk yang diizinkan",
          },
          requireTwoFactor: {
            label: "Wajibkan autentikasi dua faktor",
            description: "Wajibkan 2FA saat pengguna masuk",
          },
          socialProviders: {
            label: "Penyedia sosial",
            description: "Penyedia autentikasi sosial yang tersedia",
          },
          socialProvider: {
            title: "Penyedia sosial",
            description: "Konfigurasi penyedia autentikasi sosial",
            enabled: {
              label: "Aktif",
              description: "Apakah penyedia ini diaktifkan",
            },
            name: {
              label: "Nama penyedia",
              description: "Nama penyedia sosial",
            },
            providers: {
              label: "Opsi penyedia",
              description: "Opsi penyedia sosial yang tersedia",
            },
          },
        },
        response: {
          title: "Respons opsi masuk",
          description: "Opsi konfigurasi masuk yang tersedia",
          success: {
            badge: "Berhasil",
          },
          message: {
            content: "Pesan status",
          },
          forUser: {
            content: "Alamat email",
          },
          loginMethods: {
            title: "Metode masuk",
            description: "Metode autentikasi yang tersedia",
            password: {
              title: "Masuk dengan kata sandi",
              description: "Autentikasi kata sandi standar",
              enabled: {
                badge: "Aktif",
              },
            },
            social: {
              title: "Masuk dengan akun sosial",
              description: "Opsi autentikasi media sosial",
              enabled: {
                badge: "Aktif",
              },
              providers: {
                item: {
                  title: "Penyedia sosial",
                  description: "Penyedia autentikasi sosial",
                },
                name: {
                  content: "Nama penyedia",
                },
                id: {
                  content: "ID penyedia",
                },
                enabled: {
                  badge: "Tersedia",
                },
                description: "Deskripsi penyedia",
              },
            },
          },
          security: {
            title: "Pengaturan keamanan",
            description: "Persyaratan keamanan autentikasi",
            maxAttempts: {
              content: "Batas percobaan masuk",
            },
            requireTwoFactor: {
              badge: "Wajib 2FA",
            },
          },
          recommendations: {
            item: "Opsi masuk yang disarankan",
          },
        },
        errors: {
          validation: {
            title: "Kesalahan validasi",
            description: "Parameter permintaan tidak valid",
          },
          unauthorized: {
            title: "Belum terautentikasi",
            description: "Autentikasi diperlukan",
          },
          server: {
            title: "Kesalahan server",
            description: "Terjadi kesalahan internal pada server",
          },
          unknown: {
            title: "Kesalahan tidak dikenal",
            description: "Terjadi kesalahan yang tidak diketahui",
          },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi gangguan jaringan",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Anda tidak memiliki izin akses",
          },
          notFound: {
            title: "Tidak ditemukan",
            description: "Sumber daya tidak ditemukan",
          },
          conflict: {
            title: "Konflik data",
            description: "Terjadi konflik data",
          },
          unsavedChanges: {
            title: "Perubahan belum disimpan",
            description: "Perubahan belum disimpan",
          },
        },
        success: {
          title: "Berhasil",
          description: "Opsi masuk berhasil dimuat",
        },
        post: {
          title: "Opsi masuk",
          description: "Ambil opsi masuk yang tersedia",
          response: {
            title: "Respons opsi masuk",
            description: "Opsi konfigurasi masuk yang tersedia",
          },
          errors: {
            validation: {
              title: "Kesalahan validasi",
              description: "Parameter permintaan tidak valid",
            },
            unauthorized: {
              title: "Belum terautentikasi",
              description: "Autentikasi diperlukan",
            },
            server: {
              title: "Kesalahan server",
              description: "Terjadi kesalahan internal pada server",
            },
            unknown: {
              title: "Kesalahan tidak dikenal",
              description: "Terjadi kesalahan yang tidak diketahui",
            },
          },
          success: {
            description: "Opsi masuk berhasil dimuat",
          },
        },
        enums: {
          socialProviders: {
            google: "Google",
            github: "GitHub",
            facebook: "Facebook",
          },
        },
        messages: {
          successMessage: "Opsi masuk berhasil dimuat",
          passwordAuthDescription: "Masuk dengan email dan kata sandi Anda",
          socialAuthDescription: "Masuk dengan akun media sosial Anda",
          continueWithProvider: "Lanjutkan dengan {{provider}}",
          twoFactorRequired: "Keamanan ekstra: 2FA diperlukan",
          standardSecurity: "Persyaratan keamanan standar",
          tryPasswordFirst: "Coba masuk dengan kata sandi dulu",
          useSocialLogin: "Gunakan akun sosial",
          socialLoginFaster:
            "Masuk dengan akun sosial lebih cepat untuk pengguna baru",
        },
      },
      actions: {
        submit: "Masuk",
        submitting: "Sedang masuk...",
      },
      fields: {
        email: {
          label: "Email Anda",
          description: "Email yang Anda pakai saat mendaftar.",
          placeholder: "Masukkan email Anda",
          validation: {
            required: "Email wajib diisi",
            invalid: "Masukkan alamat email yang valid",
          },
        },
        password: {
          label: "Kata sandi Anda",
          description: "Masukkan kata sandi yang Anda buat saat mendaftar.",
          placeholder: "Masukkan kata sandi",
          help: "Masukkan kata sandi akun Anda",
          validation: {
            required: "Kata sandi wajib diisi",
            minLength: "Kata sandi minimal 8 karakter",
          },
        },
        rememberMe: {
          label: "Tetap masuk",
        },
      },
      groups: {
        credentials: {
          title: "Kredensial masuk",
          description: "Masukkan data masuk Anda",
        },
        options: {
          title: "Opsi masuk",
          description: "Preferensi dan pengaturan masuk tambahan",
        },
        preferences: {
          title: "Preferensi masuk",
          description: "Opsi masuk tambahan",
        },
        advanced: {
          title: "Opsi lanjutan",
          description: "Pengaturan masuk lanjutan",
        },
      },
      footer: {
        forgotPassword: "Lupa kata sandi?",
        createAccount: "Belum punya akun? Buat akun",
      },
      response: {
        title: "Respons masuk",
        description: "Data respons masuk",
        success: "Berhasil masuk",
        message: "Pesan status",
        user: {
          title: "Detail pengguna",
          description: "Informasi pengguna yang masuk",
          id: "ID pengguna",
          email: "Alamat email",
          firstName: "Nama depan",
          lastName: "Nama belakang",
          privateName: "Nama pribadi",
          publicName: "Nama publik",
          imageUrl: "Foto profil",
        },
        sessionInfo: {
          title: "Informasi sesi",
          description: "Detail sesi pengguna",
          expiresAt: "Sesi berakhir pada",
          rememberMeActive: "Status tetap masuk",
          loginLocation: "Lokasi masuk",
        },
        nextSteps: {
          title: "Langkah berikutnya",
          item: "Langkah berikutnya",
        },
      },
      errors: {
        title: "Gagal masuk",
        account_locked: "Akun terkunci",
        accountLocked: "Akun terkunci",
        accountLockedDescription:
          "Akun Anda sedang terkunci. Hubungi tim dukungan kami.",
        invalid_credentials: "Email atau kata sandi salah",
        two_factor_required: "Autentikasi dua faktor diperlukan",
        auth_error: "Terjadi kesalahan autentikasi",
        user_not_found: "Pengguna tidak ditemukan",
        session_creation_failed: "Gagal membuat sesi",
        token_save_failed: "Gagal menyimpan token autentikasi",
        validation: {
          title: "Validasi gagal",
          description: "Periksa kembali isian Anda",
        },
        unauthorized: {
          title: "Gagal masuk",
          description: "Kredensial tidak valid",
        },
        unknown: {
          title: "Kesalahan masuk",
          description: "Terjadi kesalahan saat proses masuk",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Koneksi gagal",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Akses masuk tidak diizinkan",
        },
        notFound: {
          title: "Pengguna tidak ditemukan",
          description: "Akun pengguna tidak ditemukan",
        },
        unsaved: {
          title: "Perubahan belum disimpan",
          description: "Perubahan belum disimpan",
        },
        conflict: {
          title: "Konflik masuk",
          description: "Terdeteksi konflik saat masuk",
        },
        server: {
          title: "Kesalahan server",
          description: "Terjadi kesalahan internal pada server",
        },
      },
      success: {
        title: "Berhasil masuk",
        description: "Anda telah masuk ke akun",
        message: "Selamat datang kembali! Anda berhasil masuk.",
      },
      token: {
        save: {
          failed: "Gagal menyimpan token autentikasi",
          success: "Token autentikasi berhasil disimpan",
        },
      },
      process: {
        failed: "Proses masuk gagal",
      },
      enums: {
        socialProviders: {
          google: "Google",
          github: "GitHub",
          facebook: "Facebook",
        },
      },
      dev: {
        quickLogin: "Masuk cepat dev",
      },
    },
    resetPassword: {
      confirm: {
        category: "Pengguna",

        title: "Konfirmasi atur ulang kata sandi",
        description:
          "Konfirmasi pengaturan ulang kata sandi dengan kata sandi baru",
        tag: "Atur ulang kata sandi",
        email: {
          title: "Kata sandi berhasil diatur ulang",
          subject: "Kata sandi berhasil diubah ({{appName}})",
          previewText:
            "Kata sandi {{appName}} Anda sudah diubah. Masuk dan lanjutkan chat dengan {{modelCount}} model AI.",
          greeting: "Halo {{name}},",
          successMessage:
            "Kata sandi Anda sudah berhasil diubah. Semuanya siap, silakan masuk dan lanjutkan percakapan Anda.",
          loginButton: "Masuk ke {{appName}}",
          promoText: "{{modelCount}} model AI. Tanpa sensor. Tanpa ceramah.",
          securityWarning:
            "Bukan Anda yang mengubah kata sandi? Segera hubungi tim dukungan karena akun Anda bisa berisiko.",
        },
        groups: {
          verification: {
            title: "Verifikasi",
            description: "Verifikasi permintaan atur ulang kata sandi Anda",
          },
          newPassword: {
            title: "Kata sandi baru",
            description: "Buat kata sandi baru Anda",
          },
        },
        fields: {
          token: {
            label: "Token atur ulang",
            description: "Token atur ulang kata sandi dari email Anda",
            placeholder: "Masukkan token atur ulang",
            help: "Cek email Anda untuk menemukan token atur ulang kata sandi lalu masukkan di sini",
            validation: {
              required: "Token atur ulang wajib diisi",
            },
          },
          email: {
            label: "Alamat email",
            description: "Alamat email Anda",
            placeholder: "Masukkan alamat email",
            validation: {
              invalid: "Masukkan alamat email yang valid",
            },
          },
          password: {
            label: "Kata sandi baru",
            description: "Kata sandi baru Anda",
            placeholder: "Masukkan kata sandi baru",
            help: "Pilih kata sandi kuat minimal 8 karakter dengan kombinasi huruf, angka, dan simbol",
            validation: {
              minLength: "Kata sandi minimal 8 karakter",
            },
          },
          confirmPassword: {
            label: "Konfirmasi kata sandi",
            description: "Konfirmasi kata sandi baru Anda",
            placeholder: "Konfirmasi kata sandi baru",
            validation: {
              minLength: "Kata sandi minimal 8 karakter",
            },
          },
        },
        validation: {
          passwords: {
            mismatch: "Kata sandi tidak cocok",
          },
        },
        response: {
          title: "Respons atur ulang kata sandi",
          description: "Respons konfirmasi pengaturan ulang kata sandi",
          message: {
            label: "Pesan",
            description: "Pesan respons",
          },
          securityTip:
            "Pertimbangkan mengaktifkan autentikasi dua faktor untuk perlindungan tambahan",
          nextSteps: [
            "Masuk dengan kata sandi baru Anda",
            "Perbarui kata sandi tersimpan di browser Anda",
            "Pertimbangkan mengaktifkan 2FA untuk keamanan ekstra",
          ],
        },
        errors: {
          title: "Gagal mengatur ulang kata sandi",
          no_email:
            "Tidak ada akun yang terdaftar dengan alamat email tersebut",
          validation: {
            title: "Kesalahan validasi",
            description: "Periksa kembali isian Anda lalu coba lagi",
            passwordsDoNotMatch: "Kata sandi tidak cocok",
          },
          unauthorized: {
            title: "Tidak diizinkan",
            description: "Token atur ulang tidak valid atau sudah kedaluwarsa",
          },
          internal: {
            title: "Kesalahan server",
            description: "Terjadi kesalahan internal pada server",
          },
          unknown: {
            title: "Kesalahan tidak dikenal",
            description: "Terjadi kesalahan yang tidak diketahui",
          },
          network: {
            title: "Kesalahan jaringan",
            description: "Gangguan koneksi jaringan",
          },
          forbidden: {
            title: "Akses ditolak",
            description:
              "Anda tidak memiliki izin untuk melakukan tindakan ini",
          },
          notFound: {
            title: "Tidak ditemukan",
            description:
              "Token atur ulang tidak ditemukan atau sudah kedaluwarsa",
          },
          unsaved: {
            title: "Perubahan belum disimpan",
            description: "Masih ada perubahan yang belum disimpan",
          },
          conflict: {
            title: "Konflik",
            description: "Terjadi konflik saat memproses permintaan Anda",
          },
        },
        success: {
          title: "Kata sandi berhasil diatur ulang",
          description: "Kata sandi Anda berhasil diubah",
          message: "Kata sandi berhasil diatur ulang",
          password_reset: "Kata sandi Anda berhasil diatur ulang",
        },
        actions: {
          requestNewLink: "Minta tautan atur ulang baru",
        },
        emailTemplates: {
          confirm: {
            name: "Email konfirmasi atur ulang kata sandi",
            description:
              "Email yang dikirim kepada pengguna setelah kata sandi berhasil diatur ulang",
            category: "Autentikasi",
            preview: {
              publicName: {
                label: "Nama publik",
                description: "Nama tampilan publik pengguna",
              },
              userId: {
                label: "ID pengguna",
                description: "Pengenal unik pengguna",
              },
            },
          },
        },
      },
      request: {
        category: "Pengguna",
        title: "Permintaan atur ulang kata sandi",
        description: "Minta pengaturan ulang kata sandi",
        tag: "Atur ulang kata sandi",
        ui: {
          title: "Atur ulang kata sandi",
          subtitle:
            "Masukkan alamat email Anda dan kami akan mengirimkan tautan untuk mengatur ulang kata sandi",
          sendResetLink: "Kirim tautan atur ulang",
          alreadyHaveAccount: "Sudah punya akun? Masuk",
        },
        actions: {
          submitting: "Mengirim...",
        },
        email: {
          title: "Atur ulang kata sandi {{appName}} Anda",
          subject: "Permintaan atur ulang kata sandi ({{appName}})",
          previewText:
            "Atur ulang kata sandi {{appName}} Anda. Tautan berlaku selama {{hours}} jam.",
          greeting: "Halo {{name}},",
          requestInfo:
            "Ada permintaan untuk mengatur ulang kata sandi akun {{appName}} Anda. Jika benar Anda yang memintanya, klik tombol di bawah.",
          buttonText: "Atur ulang kata sandi",
          expirationInfo:
            "Tautan berlaku selama {{hours}} jam. Jika Anda tidak meminta ini, abaikan saja email ini dan kata sandi Anda tetap aman.",
          signoff: "Tim {{appName}}",
          promoText: "{{modelCount}} model AI. Tanpa sensor. Tanpa ceramah.",
        },
        groups: {
          emailInput: {
            title: "Masukkan email",
            description:
              "Masukkan alamat email Anda untuk menerima panduan atur ulang",
          },
        },
        fields: {
          email: {
            label: "Alamat email",
            description: "Masukkan alamat email Anda",
            placeholder: "nama@email.com",
            help: "Masukkan alamat email yang terhubung dengan akun Anda",
            validation: {
              invalid: "Masukkan alamat email yang valid",
            },
          },
        },
        response: {
          title: "Respons permintaan atur ulang",
          description: "Respons permintaan pengaturan ulang kata sandi",
          success: {
            message: "Tautan atur ulang kata sandi berhasil dikirim",
          },
          deliveryInfo: {
            estimatedTime: "dalam 5 menit",
            expiresAt: "4 jam dari sekarang",
          },
          nextSteps: {
            checkEmail: "Periksa kotak masuk dan folder spam email Anda",
            clickLink: "Klik tautan atur ulang di dalam email",
            createPassword: "Buat kata sandi baru yang aman",
          },
        },
        errors: {
          title: "Kesalahan",
          validation: {
            title: "Kesalahan validasi",
            description: "Data yang dimasukkan tidak valid",
          },
          unauthorized: {
            title: "Tidak diizinkan",
            description: "Permintaan tidak diizinkan",
          },
          internal: {
            title: "Kesalahan internal",
            description: "Kesalahan internal server",
          },
          unknown: {
            title: "Kesalahan tidak dikenal",
            description: "Terjadi kesalahan yang tidak diketahui",
          },
          network: {
            title: "Kesalahan jaringan",
            description: "Gangguan koneksi jaringan",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Anda tidak memiliki izin akses",
          },
          notFound: {
            title: "Tidak ditemukan",
            description: "Sumber daya tidak ditemukan",
          },
          unsaved: {
            title: "Perubahan belum disimpan",
            description: "Perubahan belum disimpan",
          },
          conflict: {
            title: "Konflik",
            description: "Terjadi konflik data",
          },
          no_email:
            "Tidak ada akun yang terdaftar dengan alamat email tersebut",
          email_generation_failed: "Gagal membuat email",
        },
        success: {
          title: "Permintaan terkirim",
          description: "Permintaan atur ulang kata sandi berhasil dikirim",
        },
        post: {
          title: "Permintaan",
          description: "Endpoint permintaan",
          form: {
            title: "Konfigurasi permintaan",
            description: "Atur parameter permintaan",
          },
          response: {
            title: "Respons",
            description: "Data respons permintaan",
          },
          errors: {
            unauthorized: {
              title: "Belum terautentikasi",
              description: "Autentikasi diperlukan",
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
              title: "Kesalahan tidak dikenal",
              description: "Terjadi kesalahan yang tidak diketahui",
            },
            network: {
              title: "Kesalahan jaringan",
              description: "Terjadi gangguan jaringan",
            },
            forbidden: {
              title: "Akses ditolak",
              description: "Anda tidak memiliki izin akses",
            },
            notFound: {
              title: "Tidak ditemukan",
              description: "Sumber daya tidak ditemukan",
            },
            conflict: {
              title: "Konflik data",
              description: "Terjadi konflik data",
            },
          },
          success: {
            title: "Berhasil",
            description: "Operasi berhasil diselesaikan",
          },
        },
        emailTemplates: {
          request: {
            name: "Email permintaan atur ulang kata sandi",
            description:
              "Email yang dikirim kepada pengguna berisi tautan atur ulang kata sandi",
            category: "Autentikasi",
            preview: {
              publicName: {
                label: "Nama publik",
                description: "Nama tampilan publik pengguna",
              },
              userId: {
                label: "ID pengguna",
                description: "Pengenal unik pengguna",
              },
              passwordResetUrl: {
                label: "URL atur ulang kata sandi",
                description: "Tautan untuk mengatur ulang kata sandi",
              },
            },
          },
        },
      },
      validate: {
        category: "Pengguna",

        title: "Validasi token atur ulang kata sandi",
        description: "Endpoint validasi token atur ulang kata sandi",
        tag: "Validasi atur ulang kata sandi",
        groups: {
          tokenInput: {
            title: "Validasi token",
            description:
              "Masukkan token atur ulang kata sandi untuk divalidasi",
          },
        },
        fields: {
          token: {
            label: "Token atur ulang",
            description: "Token atur ulang kata sandi dari email",
            placeholder: "Masukkan token atur ulang",
            help: "Masukkan token yang Anda terima lewat email",
            validation: {
              required: "Token atur ulang wajib diisi",
            },
          },
        },
        response: {
          title: "Hasil validasi",
          description: "Respons validasi token",
          valid: "Token valid",
          message: "Pesan validasi",
          validationMessage: "Validasi token atur ulang selesai",
          userId: "ID pengguna",
          expiresAt: "Token berakhir pada",
          nextSteps: {
            item: "Langkah berikutnya setelah validasi",
            steps: [
              "Lanjutkan untuk membuat kata sandi baru Anda",
              "Pilih kata sandi yang kuat dan unik",
            ],
          },
        },
        errors: {
          title: "Kesalahan",
          validation: {
            title: "Kesalahan validasi",
            description: "Validasi token gagal",
          },
          unauthorized: {
            title: "Tidak diizinkan",
            description: "Token tidak valid atau sudah kedaluwarsa",
          },
          internal: {
            title: "Kesalahan internal",
            description: "Terjadi kesalahan internal pada server",
          },
          unknown: {
            title: "Kesalahan tidak dikenal",
            description: "Terjadi kesalahan yang tidak diketahui",
          },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi gangguan jaringan",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Anda tidak memiliki izin akses",
          },
          notFound: {
            title: "Tidak ditemukan",
            description: "Token tidak ditemukan",
          },
          unsaved: {
            title: "Perubahan belum disimpan",
            description: "Terdeteksi perubahan yang belum disimpan",
          },
          conflict: {
            title: "Konflik data",
            description: "Terjadi konflik data",
          },
        },
        success: {
          title: "Token valid",
          description: "Token atur ulang kata sandi valid",
        },
        post: {
          title: "Validasi",
          description: "Endpoint validasi",
          form: {
            title: "Konfigurasi validasi",
            description: "Atur parameter validasi",
          },
          response: {
            title: "Respons",
            description: "Data respons validasi",
          },
          errors: {
            unauthorized: {
              title: "Belum terautentikasi",
              description: "Autentikasi diperlukan",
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
              title: "Kesalahan tidak dikenal",
              description: "Terjadi kesalahan yang tidak diketahui",
            },
            network: {
              title: "Kesalahan jaringan",
              description: "Terjadi gangguan jaringan",
            },
            forbidden: {
              title: "Akses ditolak",
              description: "Anda tidak memiliki izin akses",
            },
            notFound: {
              title: "Tidak ditemukan",
              description: "Sumber daya tidak ditemukan",
            },
            conflict: {
              title: "Konflik data",
              description: "Terjadi konflik data",
            },
          },
          success: {
            title: "Berhasil",
            description: "Operasi berhasil diselesaikan",
          },
        },
      },
      actions: {
        back: "Kembali",
        submit: "Kirim",
        submitting: "Mengirim...",
      },
      success: {
        password_reset: "Kata sandi Anda berhasil diatur ulang.",
      },
      errors: {
        tokenValidationFailed: "Validasi token gagal",
        userLookupFailed: "Gagal mencari pengguna",
        tokenDeletionFailed: "Gagal menghapus token",
        userDeletionFailed: "Gagal menghapus pengguna",
        resetFailed: "Atur ulang kata sandi gagal",
        tokenCreationFailed: "Gagal membuat token atur ulang",
        noDataReturned: "Tidak ada data yang dikembalikan dari database",
        tokenInvalid: "Token atur ulang tidak valid",
        tokenExpired: "Token atur ulang sudah kedaluwarsa",
        tokenVerificationFailed: "Verifikasi token gagal",
        userNotFound: "Pengguna tidak ditemukan",
        passwordUpdateFailed: "Gagal memperbarui kata sandi",
        passwordResetFailed: "Atur ulang kata sandi gagal",
        requestFailed: "Permintaan atur ulang gagal",
        emailMismatch: "Email tidak cocok",
        confirmationFailed: "Konfirmasi atur ulang kata sandi gagal",
      },
    },
    signup: {
      category: "Pengguna",

      _components: {
        passwordStrength: {
          label: "Kekuatan kata sandi",
          weak: "Lemah",
          fair: "Cukup",
          good: "Baik",
          strong: "Kuat",
          requirement: {
            minLength: {
              icon: "✗",
              text: "Minimal 8 karakter",
            },
            uppercase: {
              icon: "✗",
              text: "Minimal satu huruf besar",
            },
            lowercase: {
              icon: "✗",
              text: "Minimal satu huruf kecil",
            },
            number: {
              icon: "✗",
              text: "Minimal satu angka",
            },
            special: {
              icon: "!",
              text: "Karakter khusus (opsional, menambah kekuatan)",
            },
          },
        },
        post: {
          title: "_components",
          description: "Endpoint _components",
          form: {
            title: "Konfigurasi _components",
            description: "Atur parameter _components",
          },
          response: {
            title: "Respons",
            description: "Data respons _components",
          },
          errors: {
            unauthorized: {
              title: "Belum terautentikasi",
              description: "Autentikasi diperlukan",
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
              title: "Kesalahan tidak dikenal",
              description: "Terjadi kesalahan yang tidak diketahui",
            },
            network: {
              title: "Kesalahan jaringan",
              description: "Terjadi gangguan jaringan",
            },
            forbidden: {
              title: "Akses ditolak",
              description: "Anda tidak memiliki izin akses",
            },
            notFound: {
              title: "Tidak ditemukan",
              description: "Sumber daya tidak ditemukan",
            },
            conflict: {
              title: "Konflik data",
              description: "Terjadi konflik data",
            },
          },
          success: {
            title: "Berhasil",
            description: "Operasi berhasil diselesaikan",
          },
        },
      },
      title: "Pendaftaran pengguna",
      description: "Endpoint pendaftaran pengguna",
      tag: "Autentikasi",
      form: {
        title: "Selamat datang di AI tanpa sensor",
        description:
          "Ikut bangun AI tanpa sensor yang mengutamakan privasi dan benar-benar independen. unbottled.ai bersifat open source dan digerakkan komunitas. Setiap akun baru mendukung pengembangan teknologi AI yang menghormati kebebasan Anda.",
      },
      actions: {
        submit: "Buat akun",
        submitting: "Membuat akun...",
      },
      fields: {
        privateName: {
          label: "Nama pribadi Anda",
          description:
            "Cara AI menyapa Anda di percakapan pribadi. Hanya antara Anda dan AI, sepenuhnya privat.",
          placeholder: "Masukkan nama Anda",
          validation: {
            required: "Nama pribadi wajib diisi",
            minLength: "Nama minimal 2 karakter",
            maxLength: "Nama maksimal 100 karakter",
          },
        },
        publicName: {
          label: "Nama publik Anda",
          description:
            "Identitas Anda di chat publik dan forum. Pengguna lain dan AI akan melihat nama ini. Pilih dengan bijak karena nama ini mewakili Anda di komunitas.",
          placeholder: "Masukkan nama tampilan",
          validation: {
            required: "Nama tampilan wajib diisi",
            minLength: "Nama tampilan minimal 2 karakter",
            maxLength: "Nama tampilan maksimal 100 karakter",
          },
        },
        email: {
          label: "Email Anda",
          description:
            "Digunakan untuk masuk dan komunikasi akun. Disimpan secara privat dan tidak pernah dibagikan ke pengguna lain atau AI.",
          placeholder: "Masukkan alamat email",
          help: "Ini akan menjadi email masuk dan kontak utama Anda",
          validation: {
            required: "Email wajib diisi",
            invalid: "Masukkan alamat email yang valid",
          },
        },
        password: {
          label: "Kata sandi Anda",
          description:
            "Kata sandi yang kuat melindungi akun Anda. Enkripsi end-to-end akan segera hadir; saat itu aktif, atur ulang kata sandi akan menghapus riwayat pesan karena hanya Anda yang memegang kunci dekripsinya. Simpan di tempat yang aman.",
          placeholder: "Masukkan kata sandi",
          validation: {
            required: "Kata sandi wajib diisi",
            minLength: "Kata sandi minimal 8 karakter",
            complexity:
              "Kata sandi harus mengandung huruf besar, huruf kecil, dan angka",
          },
        },
        confirmPassword: {
          label: "Konfirmasi kata sandi",
          validation: {
            required: "Konfirmasi kata sandi Anda",
            minLength: "Kata sandi minimal 8 karakter",
            mismatch: "Kata sandi tidak cocok",
          },
        },
        subscribeToNewsletter: {
          label: "Langganan newsletter",
          description:
            "Kabar berkala soal model dan fitur baru. Tanpa spam, hanya yang penting.",
        },
        acceptTerms: {
          label: "Setujui syarat dan ketentuan",
          description:
            "Syarat dan ketentuan kami menghormati kebebasan serta privasi Anda.",
          termsLink: "ketentuan",
          conditionsLink: "kebijakan privasi",
          descriptionPrefix: "Seluruh",
          descriptionAnd: "dan",
          descriptionSuffix: "kami menghormati kebebasan Anda.",
          validation: {
            required:
              "Anda harus menyetujui syarat dan ketentuan untuk melanjutkan",
          },
        },
        referralCode: {
          label: "Kode referral (opsional)",
          description:
            "Punya teman di unbottled.ai? Masukkan kodenya untuk mendukung mereka. Mereka akan mendapat imbalan karena mengajak Anda.",
          placeholder: "Masukkan kode referral (opsional)",
          labelPrefilled: "Kode referral",
          descriptionPrefilled:
            "Teman Anda akan mendapat imbalan saat Anda membuat akun.",
        },
        supportedSkillId: {
          label: "Dukung kreator",
          description:
            "Pendaftaran Anda mendukung kreator skill ini dengan bonus +5% dari langganan Anda.",
          selectorTitle: "Dukung kreator",
          selectorDescription:
            "Anda menambahkan skill buatan kreator independen ke favorit. Pilih satu untuk didukung agar mereka menerima +5% dari langganan Anda. Pilihan ini bisa diubah kapan saja.",
          selectorNone: "Tidak ada (lewati)",
        },
        localFavorites: {
          label: "Favorit lokal",
        },
      },

      footer: {
        alreadyHaveAccount: "Sudah punya akun? Masuk",
      },
      errors: {
        title: "Pendaftaran gagal",
        validation: {
          title: "Kesalahan validasi",
          description: "Periksa kembali isian Anda lalu coba lagi",
        },
        unauthorized: {
          title: "Belum terautentikasi",
          description: "Autentikasi diperlukan",
        },
        server: {
          title: "Kesalahan server",
          description: "Terjadi kesalahan internal pada server",
        },
        unknown: {
          title: "Kesalahan tidak dikenal",
          description: "Terjadi kesalahan tak terduga",
        },
        conflict: {
          title: "Konflik akun",
          description: "Akun dengan email ini sudah terdaftar",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Akses ditolak",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Terjadi gangguan jaringan",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Sumber daya tidak ditemukan",
        },
        unsaved: {
          title: "Perubahan belum disimpan",
          description: "Masih ada perubahan yang belum disimpan",
        },
        internal: {
          title: "Kesalahan internal",
          description: "Terjadi kesalahan internal",
        },
      },
      emailCheck: {
        title: "Pemeriksaan ketersediaan email",
        description: "Periksa apakah email tersedia untuk pendaftaran",
        tag: "Cek email",
        fields: {
          email: {
            label: "Alamat email",
            description: "Email yang akan diperiksa",
            placeholder: "Masukkan alamat email",
            validation: {
              invalid: "Format email tidak valid",
            },
          },
        },
        response: {
          title: "Respons cek email",
          description: "Hasil pemeriksaan ketersediaan email",
          available: "Email tersedia",
          message: "Pesan ketersediaan",
        },
        errors: {
          validation: {
            title: "Email tidak valid",
            description: "Masukkan alamat email yang valid",
          },
          internal: {
            title: "Gagal memeriksa email",
            description: "Terjadi kesalahan saat memeriksa ketersediaan email",
          },
          unknown: {
            title: "Kesalahan tidak dikenal",
            description: "Terjadi kesalahan tak terduga",
          },
          conflict: {
            title: "Email sudah digunakan",
            description: "Email ini sudah terdaftar",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Anda tidak memiliki izin untuk memeriksa email ini",
          },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi gangguan jaringan saat memeriksa email",
          },
          notFound: {
            title: "Layanan tidak ditemukan",
            description: "Layanan pemeriksaan email tidak tersedia",
          },
          unauthorized: {
            title: "Belum terautentikasi",
            description: "Autentikasi diperlukan untuk memeriksa email",
          },
          unsaved: {
            title: "Perubahan belum disimpan",
            description: "Masih ada perubahan yang belum disimpan",
          },
        },
        success: {
          title: "Pemeriksaan email selesai",
          description: "Ketersediaan email berhasil diperiksa",
        },
      },
      post: {
        title: "Buat akun",
        description: "Endpoint pendaftaran",
        form: {
          title: "Konfigurasi pendaftaran",
          description: "Atur parameter pendaftaran",
        },
        response: {
          title: "Respons",
          description: "Data respons pendaftaran",
          success: "Pendaftaran berhasil",
          message: "Pesan status",
          userId: "ID pengguna",
          nextSteps: "Langkah berikutnya",
        },
        errors: {
          unauthorized: {
            title: "Belum terautentikasi",
            description: "Autentikasi diperlukan",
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
            title: "Kesalahan tidak dikenal",
            description: "Terjadi kesalahan yang tidak diketahui",
          },
          network: {
            title: "Kesalahan jaringan",
            description: "Terjadi gangguan jaringan",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Anda tidak memiliki izin akses",
          },
          notFound: {
            title: "Tidak ditemukan",
            description: "Sumber daya tidak ditemukan",
          },
          conflict: {
            title: "Konflik data",
            description: "Terjadi konflik data",
          },
          unsaved: {
            title: "Perubahan belum disimpan",
            description: "Masih ada perubahan yang belum disimpan",
          },
        },
        success: {
          title: "Berhasil",
          description: "Operasi berhasil diselesaikan",
          processing: "Pendaftaran berhasil diproses",
        },
      },
      response: {
        title: "Respons",
        description: "Data respons pendaftaran",
        success: "Pendaftaran berhasil",
        message: "Pesan status",
        user: {
          id: "ID pengguna",
          email: "Alamat email",
          firstName: "Nama depan",
          lastName: "Nama belakang",
          privateName: "Nama pribadi",
          publicName: "Nama publik",
          imageUrl: "URL foto profil",
          verificationRequired: "Perlu verifikasi",
        },
        verificationInfo: {
          title: "Verifikasi email",
          description: "Detail proses verifikasi email",
          emailSent: "Email terkirim",
          expiresAt: "Verifikasi berakhir pada",
          checkSpamFolder: "Periksa folder spam",
        },
        nextSteps: "Langkah berikutnya",
      },
      success: {
        title: "Pendaftaran berhasil",
        description: "Akun Anda berhasil dibuat",
      },
      admin_notification: {
        title: "Pendaftaran pengguna baru",
        subject: "Pendaftaran pengguna baru ({{privateName}})",
        preview: "Pengguna baru {{privateName}} telah mendaftar",
        message: "Pengguna baru telah mendaftar di {{appName}}",
        privateName: "Nama pribadi",
        publicName: "Nama publik",
        email: "Email",
        locale: "Bahasa",
        creditBalance: "Saldo kredit",
        leadCreditBalance: "Saldo kredit lead",
        signup_preferences: "Preferensi pendaftaran",
        user_details: "Detail pengguna",
        basic_information: "Informasi dasar",
        signup_type: "Jenis pendaftaran",
        direct_signup: "Pendaftaran langsung",
        newsletter: "Newsletter",
        subscribed: "Berlangganan",
        not_subscribed: "Tidak berlangganan",
        signup_details: "Detail pendaftaran",
        signup_date: "Tanggal pendaftaran",
        user_id: "ID pengguna",
        recommended_next_steps: "Langkah berikutnya yang disarankan",
        direct_recommendation:
          "Tinjau profil pengguna dan pengaturan pembayaran",
        contact_user: "Hubungi pengguna",
        footer: "Ini adalah notifikasi otomatis dari {{appName}}",
      },
      email: {
        subject: "Akun siap. {{appName}} menanti Anda",
        previewText:
          "Halo {{privateName}}, akun Anda sudah siap. Mulai chat dengan Claude, GPT, Gemini, DeepSeek, dan {{modelCount}} model lainnya. Gratis, tanpa kartu.",
        headline: "AI Anda sudah siap.",
        greeting: "Halo {{privateName}},",
        intro:
          "Selamat datang di {{appName}}. Semua yang Anda suka dari ChatGPT, ditambah model open source dan tanpa sensor. Satu akun, satu tempat.",
        models: {
          title: "{{modelCount}} model dalam 3 kategori",
          mainstream: "Mainstream",
          open: "Open source",
          uncensored: "Tanpa sensor",
        },
        free: {
          title: "Yang Anda dapatkan gratis, selamanya:",
          credits:
            "{{freeCreditsSignedIn}} kredit gratis setiap bulan, atau {{freeCreditsMax}} dengan newsletter. Tanpa kartu.",
          allModels: "Akses ke semua {{modelCount}} model AI",
          uncensored:
            "Model tanpa sensor yang langsung menjawab pertanyaan Anda",
          chatModes: "Mode chat Pribadi, Incognito, Bersama, dan Publik",
          noCard: "Tanpa kartu kredit. Selamanya.",
        },
        ctaButton: "Mulai chat sekarang",
        upgrade: {
          title: "Butuh lebih banyak?",
          desc: "Paket mulai {{subscriptionPrice}}/bulan untuk {{subscriptionCredits}} kredit, hingga {{ultraCredits}} kredit seharga {{ultraPrice}}. Pelanggan bisa menambah paket kredit yang tidak pernah kedaluwarsa.",
          cta: "Lihat paket",
        },
        signoff: "Selamat mengobrol,\nTim {{appName}}",
        ps: "P.S. Gunakan mode Incognito agar percakapan tetap tersimpan di perangkat Anda saja. Kami tidak pernah menyimpannya di server kami (media yang dihasilkan disimpan sementara untuk alasan teknis).",
      },
      emailTemplates: {
        welcome: {
          name: "Email sambutan pendaftaran",
          description:
            "Email sambutan yang dikirim setelah pengguna berhasil mendaftar",
          category: "Autentikasi",
          preview: {
            privateName: {
              label: "Nama pribadi",
              description: "Nama pribadi pengguna",
            },
            userId: {
              label: "ID pengguna",
              description: "Pengenal unik pengguna",
            },
            leadId: {
              label: "ID lead",
              description: "Pengenal lead pengguna",
            },
          },
        },
        adminSignup: {
          name: "Email notifikasi pendaftaran admin",
          description:
            "Email yang dikirim ke admin saat pengguna baru mendaftar",
          category: "Administrasi",
          preview: {
            privateName: {
              label: "Nama pribadi",
            },
            publicName: {
              label: "Nama publik",
            },
            email: {
              label: "Alamat email",
            },
            userId: {
              label: "ID pengguna",
            },
            subscribeToNewsletter: {
              label: "Langganan newsletter",
            },
          },
        },
      },
    },
  },
  search: {
    category: "Pengguna",

    title: "Pencarian pengguna",
    description: "Cari pengguna",
    tag: "Pencarian pengguna",
    container: {
      title: "Wadah pencarian",
      description: "Wadah pencarian pengguna",
    },
    groups: {
      searchCriteria: {
        title: "Kriteria pencarian",
        description: "Tentukan parameter pencarian Anda",
      },
      filters: {
        title: "Filter lanjutan",
        description: "Opsi penyaringan tambahan",
      },
      pagination: {
        title: "Paginasi",
        description: "Atur pembagian halaman hasil",
      },
    },
    fields: {
      search: {
        label: "Kata kunci pencarian",
        description: "Masukkan kata kunci pencarian",
        placeholder: "Cari pengguna...",
        help: "Cari berdasarkan nama, email, atau perusahaan",
        validation: {
          minLength: "Kata kunci pencarian minimal 2 karakter",
        },
      },
      roles: {
        label: "Peran pengguna",
        description: "Filter berdasarkan peran pengguna",
        placeholder: "Pilih peran...",
        help: "Pilih satu atau lebih peran untuk disaring",
      },
      status: {
        label: "Status pengguna",
        description: "Filter berdasarkan status pengguna",
        placeholder: "Pilih status...",
        help: "Filter pengguna aktif, nonaktif, atau semua pengguna",
      },
      limit: {
        label: "Batas",
        description: "Jumlah hasil maksimal",
        help: "Tentukan jumlah hasil yang ditampilkan (bawaan: 10)",
      },
      offset: {
        label: "Offset",
        description: "Jumlah hasil yang dilewati",
        help: "Tentukan offset paginasi (bawaan: 0)",
      },
    },
    status: {
      active: "Aktif",
      inactive: "Nonaktif",
      all: "Semua",
    },
    response: {
      title: "Hasil pencarian",
      description: "Hasil pencarian pengguna",
      success: {
        badge: "Berhasil",
      },
      message: {
        content: "Pesan hasil pencarian",
      },
      searchInfo: {
        title: "Informasi pencarian",
        description: "Detail operasi pencarian",
        searchTerm: "Kata kunci",
        appliedFilters: "Filter aktif",
        searchTime: "Waktu pencarian",
        totalResults: "Total hasil",
      },
      pagination: {
        title: "Info paginasi",
        description: "Informasi navigasi halaman",
        currentPage: "Halaman saat ini",
        totalPages: "Total halaman",
        itemsPerPage: "Item per halaman",
        totalItems: "Total item",
        hasMore: "Ada halaman berikutnya",
        hasPrevious: "Ada halaman sebelumnya",
      },
      actions: {
        title: "Tindakan tersedia",
        description: "Tindakan yang dapat dilakukan pada hasil pencarian",
        type: "Jenis tindakan",
        label: "Tindakan",
        href: "Tautan",
      },
      users: {
        label: "Pengguna ditemukan",
        description: "Daftar pengguna yang cocok",
        item: {
          title: "Pengguna",
          description: "Informasi akun pengguna",
        },
        id: "ID pengguna",
        leadId: "ID lead",
        isPublic: "Publik",
        firstName: "Nama depan",
        lastName: "Nama belakang",
        privateName: "Nama pribadi",
        publicName: "Nama publik",
        company: "Perusahaan",
        email: "Email",
        imageUrl: "Avatar",
        isActive: "Aktif",
        emailVerified: "Email terverifikasi",
        requireTwoFactor: "Wajib 2FA",
        marketingConsent: "Persetujuan pemasaran",
        userRoles: {
          item: {
            title: "Peran",
            description: "Penetapan peran pengguna",
          },
          id: "ID peran",
          role: "Peran",
        },
        createdAt: "Dibuat",
        updatedAt: "Diperbarui",
      },
    },
    columns: {
      firstName: "Nama depan",
      lastName: "Nama belakang",
      privateName: "Nama pribadi",
      publicName: "Nama publik",
      email: "Email",
      company: "Perusahaan",
      userRoles: "Peran",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter pencarian tidak valid",
      },
      unauthorized: {
        title: "Belum terautentikasi",
        description: "Pencarian tidak diizinkan",
      },
      internal: {
        title: "Kesalahan internal",
        description: "Kesalahan internal server",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Gangguan koneksi jaringan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin akses",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Pengguna tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik pencarian",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan belum disimpan",
      },
    },
    success: {
      title: "Pencarian berhasil",
      description: "Pencarian berhasil diselesaikan",
    },
    post: {
      title: "Pencarian",
      description: "Endpoint pencarian",
      form: {
        title: "Konfigurasi pencarian",
        description: "Atur parameter pencarian",
      },
      response: {
        title: "Respons",
        description: "Data respons pencarian",
      },
      errors: {
        unauthorized: {
          title: "Belum terautentikasi",
          description: "Autentikasi diperlukan",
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
          title: "Kesalahan tidak dikenal",
          description: "Terjadi kesalahan yang tidak diketahui",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Terjadi gangguan jaringan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak memiliki izin akses",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Sumber daya tidak ditemukan",
        },
        conflict: {
          title: "Konflik data",
          description: "Terjadi konflik data",
        },
      },
      success: {
        title: "Berhasil",
        description: "Operasi berhasil diselesaikan",
      },
    },
  },
  "session-cleanup": {
    category: "Pengguna",

    post: {
      title: "Pembersihan sesi",
      description: "Bersihkan sesi pengguna dan token yang sudah kedaluwarsa",
      tag: "Pembersihan sesi",
      container: {
        title: "Pembersihan sesi",
        description: "Atur dan jalankan pembersihan sesi",
      },
      fields: {
        sessionRetentionDays: {
          label: "Hari retensi sesi",
          description: "Jumlah hari penyimpanan sesi",
        },
        tokenRetentionDays: {
          label: "Hari retensi token",
          description: "Jumlah hari penyimpanan token",
        },
        batchSize: {
          label: "Ukuran batch",
          description: "Jumlah data yang diproses per batch",
        },
        dryRun: {
          label: "Simulasi (dry run)",
          description: "Jalankan tanpa benar-benar menghapus data",
        },
      },
      response: {
        sessionsDeleted: "Sesi dihapus",
        tokensDeleted: "Token dihapus",
        totalProcessed: "Total diproses",
        executionTimeMs: "Waktu eksekusi (ms)",
      },
      errors: {
        unauthorized: {
          title: "Belum terautentikasi",
          description:
            "Anda harus menjadi admin untuk menjalankan pembersihan sesi",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak memiliki izin akses",
        },
        server: {
          title: "Kesalahan server",
          description: "Kesalahan internal server saat pembersihan",
        },
        unknown: {
          title: "Kesalahan tidak dikenal",
          description: "Terjadi kesalahan yang tidak diketahui",
        },
        validation: {
          title: "Kesalahan validasi",
          description: "Konfigurasi pembersihan tidak valid",
        },
      },
      success: {
        title: "Pembersihan sesi selesai",
        description: "Sesi dan token berhasil dibersihkan",
      },
    },
    task: {
      name: "user-session-cleanup",
      description:
        "Bersihkan sesi pengguna yang kedaluwarsa untuk menjaga keamanan sistem",
      purpose: "Menghapus sesi kedaluwarsa guna menjaga keamanan dan performa",
      impact:
        "Meningkatkan performa dan keamanan sistem dengan menghapus data sesi usang",
      rollback: "Rollback tidak berlaku untuk operasi pembersihan",
    },
    errors: {
      default: "Terjadi kesalahan saat pembersihan sesi",
      execution_failed: {
        title: "Pembersihan sesi gagal",
        description: "Gagal membersihkan sesi yang kedaluwarsa",
      },
      partial_failure: {
        title: "Pembersihan sesi gagal sebagian",
        description: "Sebagian sesi tidak dapat dibersihkan",
      },
      unknown_error: {
        title: "Kesalahan pembersihan sesi tidak dikenal",
        description: "Terjadi kesalahan tidak dikenal saat pembersihan sesi",
      },
      invalid_session_retention: {
        title: "Retensi sesi tidak valid",
        description: "Periode retensi sesi yang dimasukkan tidak valid",
      },
      invalid_token_retention: {
        title: "Retensi token tidak valid",
        description: "Periode retensi token yang dimasukkan tidak valid",
      },
      invalid_batch_size: {
        title: "Ukuran batch tidak valid",
        description:
          "Ukuran batch yang dimasukkan untuk pembersihan tidak valid",
      },
      validation_failed: {
        title: "Validasi gagal",
        description: "Validasi konfigurasi pembersihan sesi gagal",
      },
    },
    success: {
      title: "Pembersihan sesi selesai",
      description: "Sesi yang kedaluwarsa berhasil dibersihkan",
    },
    monitoring: {
      alertTrigger: "Tugas pembersihan sesi gagal",
    },
    documentation: {
      overview:
        "Tugas ini menghapus sesi pengguna yang sudah kedaluwarsa dari sistem untuk menjaga keamanan dan performa",
    },
  },
  sessionCleanup: {
    category: "Pengguna",

    post: {
      title: "Pembersihan sesi",
      description: "Bersihkan sesi pengguna dan token yang sudah kedaluwarsa",
      tag: "Pembersihan sesi",
      container: {
        title: "Pembersihan sesi",
        description: "Atur dan jalankan pembersihan sesi",
      },
      fields: {
        sessionRetentionDays: {
          label: "Hari retensi sesi",
          description: "Jumlah hari penyimpanan sesi",
        },
        tokenRetentionDays: {
          label: "Hari retensi token",
          description: "Jumlah hari penyimpanan token",
        },
        batchSize: {
          label: "Ukuran batch",
          description: "Jumlah data yang diproses per batch",
        },
        dryRun: {
          label: "Simulasi (dry run)",
          description: "Jalankan tanpa benar-benar menghapus data",
        },
      },
      response: {
        sessionsDeleted: "Sesi dihapus",
        tokensDeleted: "Token dihapus",
        totalProcessed: "Total diproses",
        executionTimeMs: "Waktu eksekusi (ms)",
      },
      errors: {
        unauthorized: {
          title: "Belum terautentikasi",
          description:
            "Anda harus menjadi admin untuk menjalankan pembersihan sesi",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak memiliki izin akses",
        },
        server: {
          title: "Kesalahan server",
          description: "Kesalahan internal server saat pembersihan",
        },
        unknown: {
          title: "Kesalahan tidak dikenal",
          description: "Terjadi kesalahan yang tidak diketahui",
        },
        validation: {
          title: "Kesalahan validasi",
          description: "Konfigurasi pembersihan tidak valid",
        },
      },
      success: {
        title: "Pembersihan sesi selesai",
        description: "Sesi dan token berhasil dibersihkan",
      },
    },
    task: {
      name: "user-session-cleanup",
      description:
        "Bersihkan sesi pengguna yang kedaluwarsa untuk menjaga keamanan sistem",
      purpose: "Menghapus sesi kedaluwarsa guna menjaga keamanan dan performa",
      impact:
        "Meningkatkan performa dan keamanan sistem dengan menghapus data sesi usang",
      rollback: "Rollback tidak berlaku untuk operasi pembersihan",
    },
    errors: {
      default: "Terjadi kesalahan saat pembersihan sesi",
      execution_failed: {
        title: "Pembersihan sesi gagal",
        description: "Gagal membersihkan sesi yang kedaluwarsa",
      },
      partial_failure: {
        title: "Pembersihan sesi gagal sebagian",
        description: "Sebagian sesi tidak dapat dibersihkan",
      },
      unknown_error: {
        title: "Kesalahan pembersihan sesi tidak dikenal",
        description: "Terjadi kesalahan tidak dikenal saat pembersihan sesi",
      },
      invalid_session_retention: {
        title: "Retensi sesi tidak valid",
        description: "Periode retensi sesi yang dimasukkan tidak valid",
      },
      invalid_token_retention: {
        title: "Retensi token tidak valid",
        description: "Periode retensi token yang dimasukkan tidak valid",
      },
      invalid_batch_size: {
        title: "Ukuran batch tidak valid",
        description:
          "Ukuran batch yang dimasukkan untuk pembersihan tidak valid",
      },
      validation_failed: {
        title: "Validasi gagal",
        description: "Validasi konfigurasi pembersihan sesi gagal",
      },
    },
    success: {
      title: "Pembersihan sesi selesai",
      description: "Sesi yang kedaluwarsa berhasil dibersihkan",
    },
    monitoring: {
      alertTrigger: "Tugas pembersihan sesi gagal",
    },
    documentation: {
      overview:
        "Tugas ini menghapus sesi pengguna yang sudah kedaluwarsa dari sistem untuk menjaga keamanan dan performa",
    },
  },
  userRoles: {
    errors: {
      find_failed: "Gagal mencari peran pengguna",
      batch_find_failed: "Gagal mencari peran pengguna secara massal",
      not_found: "Peran pengguna tidak ditemukan",
      lookup_failed: "Gagal memeriksa peran pengguna",
      add_failed: "Gagal menambahkan peran ke pengguna",
      no_data_returned: "Tidak ada data yang dikembalikan dari database",
      remove_failed: "Gagal menghapus peran dari pengguna",
      check_failed: "Gagal memeriksa apakah pengguna memiliki peran",
      delete_failed: "Gagal menghapus peran pengguna",
      endpoint_not_created: "Endpoint peran pengguna belum dibuat",
    },
    post: {
      title: "Peran pengguna",
      description: "Endpoint peran pengguna",
      form: {
        title: "Konfigurasi peran pengguna",
        description: "Atur parameter peran pengguna",
      },
      response: {
        title: "Respons",
        description: "Data respons peran pengguna",
      },
      errors: {
        unauthorized: {
          title: "Belum terautentikasi",
          description: "Autentikasi diperlukan",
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
          title: "Kesalahan tidak dikenal",
          description: "Terjadi kesalahan yang tidak diketahui",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Terjadi gangguan jaringan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak memiliki izin akses",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Sumber daya tidak ditemukan",
        },
        conflict: {
          title: "Konflik data",
          description: "Terjadi konflik data",
        },
        database_connection_failed: {
          title: "Koneksi database gagal",
          description: "Gagal terhubung ke database",
        },
      },
      success: {
        title: "Berhasil",
        description: "Operasi berhasil diselesaikan",
      },
    },
    enums: {
      userRole: {
        public: "Publik",
        customer: "Pelanggan",
        partnerAdmin: "Admin mitra",
        partnerEmployee: "Karyawan mitra",
        admin: "Admin",
        cliOff: "CLI nonaktif",
        cliAuthBypass: "Lewati autentikasi CLI",
        aiToolOff: "Alat AI nonaktif",
        webOff: "Web nonaktif",
        mcpOff: "MCP nonaktif",
        mcpVisible: "Terlihat di MCP",
        productionOff: "Produksi nonaktif",
        skillOff: "Skill nonaktif",
      },
    },
  },
  profileVisibility: {
    public: "Publik",
    private: "Pribadi",
    contactsOnly: "Hanya kontak",
  },
  contactMethods: {
    email: "Email",
    phone: "Telepon",
    sms: "SMS",
    whatsapp: "WhatsApp",
  },
  theme: {
    light: "Terang",
    dark: "Gelap",
    system: "Sistem",
  },
  userDetailLevel: {
    minimal: "Minimal",
    standard: "Standar",
    complete: "Lengkap",
  },
  language: {
    it: "Italia",
    es: "Spanyol",
    sk: "Slovakia",
    en: "Inggris",
    de: "Jerman",
    pl: "Polandia",
    fr: "Prancis",
  },
  timezone: {
    utc: "UTC",
    america_new_york: "America/New_York",
    america_los_angeles: "America/Los_Angeles",
    europe_london: "Europe/London",
    europe_berlin: "Europe/Berlin",
    europe_warsaw: "Europe/Warsaw",
    asia_tokyo: "Asia/Tokyo",
    australia_sydney: "Australia/Sydney",
  },
  errors: {
    emailAlreadyInUse: "Alamat email sudah digunakan",
    locale_required: "Parameter lokal wajib diisi",
    auth_required:
      "Autentikasi diperlukan. Salah satu peran berikut: {{roles}}",
    auth_retrieval_failed: "Gagal mengambil data autentikasi: {{error}}",
    not_found: "Pengguna tidak ditemukan",
    not_found_by_id: "Tidak ada pengguna dengan ID {{userId}}",
    not_found_by_email: "Tidak ada pengguna dengan email {{email}}",
    roles_lookup_failed: "Gagal memeriksa peran untuk pengguna {{userId}}",
    roles_batch_fetch_failed:
      "Gagal mengambil peran secara massal untuk {{count}} pengguna",
    id_lookup_failed: "Gagal mencari pengguna {{userId}}: {{error}}",
    email_lookup_failed:
      "Gagal mencari pengguna dengan email {{email}}: {{error}}",
    email_check_failed: "Gagal memeriksa email {{email}}: {{error}}",
    email_duplicate_check_failed:
      "Gagal memeriksa email {{email}} terhadap pengguna lain (kecuali {{excludeUserId}}): {{error}}",
    search_failed: "Gagal mencari pengguna untuk {{query}}: {{error}}",
    list_failed: "Gagal memuat daftar pengguna: {{error}}",
    email_already_in_use: "Alamat email sudah digunakan",
    creation_failed: "Gagal membuat pengguna: {{error}}",
    no_data_returned: "Tidak ada data yang dikembalikan dari database",
    password_hashing_failed:
      "Gagal melakukan hash kata sandi untuk {{email}}: {{error}}",
    not_implemented_on_native: "Fitur ini belum tersedia di React Native",
    count_failed: "Gagal mengambil jumlah pengguna: {{error}}",
  },
  userNoteType: {
    note: "Catatan",
    call: "Panggilan",
    email: "Email",
    meeting: "Rapat",
    task: "Tugas",
  },
  notifications: {
    profileUpdated: {
      title: "Profil diperbarui",
      description: "Profil Anda berhasil diperbarui",
    },
    updateFailed: {
      title: "Pembaruan gagal",
      description: "Gagal memperbarui profil Anda. Coba lagi.",
    },
  },
};
