import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  // Main user profile routes
  get: {
    title: "Lihat profil pengguna",
    titleShort: "Profil saya",
    description: "Lihat informasi profil pengguna saat ini",
    response: {
      title: "Respons profil pengguna",
      description: "Data profil pengguna saat ini",
      id: "ID pengguna",
      leadId: "ID prospek",
      isPublic: "Profil publik",
      email: "Alamat email",
      privateName: "Nama privat",
      publicName: "Nama publik",
      locale: "Setelan bahasa",
      isActive: "Status aktif",
      emailVerified: "Email terverifikasi",
      emailConfirmationDeferred: "Konfirmasi email belum diperlukan",
      pendingEmail: "Email menunggu konfirmasi",
      requireTwoFactor: "Autentikasi dua faktor wajib",
      marketingConsent: "Persetujuan menerima promosi",
      userRoles: "Peran pengguna",
      roles: "Peran",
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
      guest:
        "Belum ada yang masuk: ini tamu, dan tamu tidak punya profil. Profil tersedia setelah masuk atau mendaftar.",
      unauthorized: {
        title: "Perlu masuk",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses tidak diizinkan",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Profil pengguna tidak ditemukan",
        detail: "Profil Anda tidak ditemukan (pengguna {{userId}})",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      internal: {
        title: "Kesalahan internal",
        description: "Terjadi kesalahan internal pada server",
        detail:
          "Gagal memuat profil Anda (pengguna {{userId}}). Rincian kesalahan: {{error}}",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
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
    titleShort: "Perbarui profil",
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
        description: "Atur siapa yang bisa melihat informasi profil Anda",
      },
      profileInfo: {
        title: "Profil kreator",
        description:
          "Bio, tautan media sosial, dan tampilan merek untuk halaman skill Anda",
      },
    },
    fields: {
      email: {
        label: "Alamat email",
        description:
          "Gunakan alamat ini untuk masuk. Alamat baru mulai berlaku setelah Anda mengeklik tautan yang kami kirim ke sana.",
        placeholder: "Masukkan alamat email",
        help: "Kami memakai alamat email ini untuk mengirim notifikasi dan pesan terkait akun",
        validation: {
          invalid: "Masukkan alamat email yang valid",
        },
      },
      currentPassword: {
        label: "Kata sandi saat ini",
        description:
          "Untuk memastikan bahwa Anda sendiri yang mengganti alamat email.",
        placeholder: "Kata sandi Anda saat ini",
      },
      privateName: {
        label: "Nama privat",
        description: "Nama yang digunakan secara internal",
        placeholder: "Masukkan nama privat",
        help: "Kami memakai nama ini untuk keperluan internal dan komunikasi pribadi",
        validation: {
          minLength: "Nama privat harus terdiri dari minimal 2 karakter",
          maxLength: "Nama privat tidak boleh lebih dari 50 karakter",
        },
      },
      publicName: {
        label: "Nama publik",
        description: "Nama yang tampil ke publik",
        placeholder: "Masukkan nama publik",
        help: "Pengguna lain bisa melihat nama ini",
        validation: {
          minLength: "Nama publik harus terdiri dari minimal 2 karakter",
          maxLength: "Nama publik tidak boleh lebih dari 50 karakter",
        },
      },
      imageUrl: {
        label: "Foto profil",
        description: "URL foto profil Anda",
        placeholder: "Masukkan URL gambar",
        help: "Masukkan URL gambar yang ingin Anda jadikan foto profil",
        validation: {
          invalid: "Masukkan URL gambar yang valid",
        },
      },
      company: {
        label: "Perusahaan",
        description: "Nama perusahaan Anda",
        placeholder: "Masukkan nama perusahaan",
        help: "Nama perusahaan akan tampil di profil Anda",
        validation: {
          maxLength: "Nama perusahaan tidak boleh lebih dari 100 karakter",
        },
      },
      visibility: {
        label: "Visibilitas profil",
        description: "Siapa yang bisa melihat profil Anda",
        placeholder: "Pilih visibilitas",
        help: "Pilih siapa yang bisa melihat profil Anda. Publik berarti semua orang, privat berarti hanya Anda, atau batasi ke kontak saja.",
      },
      marketingConsent: {
        label: "Langganan buletin",
        description:
          "Sesekali kami mengirim kabar penting tentang model dan fitur baru. Bebas spam.",
        placeholder: "Aktifkan email pemasaran",
        help: "Pilih apakah Anda ingin menerima email pemasaran dan pesan promosi",
      },
      bio: {
        label: "Bio",
        description: "Deskripsi singkat tentang diri Anda",
        placeholder: "Ceritakan sedikit tentang diri Anda...",
        help: "Tulis perkenalan singkat yang akan tampil di profil Anda",
        validation: {
          maxLength: "Bio tidak boleh lebih dari 500 karakter",
        },
      },
      websiteUrl: {
        label: "Situs web",
        description: "Situs web pribadi atau usaha Anda",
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
        description:
          "Tentukan slug yang akan tampil di tautan profil publik Anda",
        placeholder: "jane-doe",
        validation: {
          invalid: "Gunakan huruf kecil, angka, dan tanda hubung saja",
        },
      },
      creatorAccentColor: {
        label: "Warna aksen",
        description:
          "Kode warna heksadesimal untuk tampilan merek di halaman skill Anda (opsional)",
        placeholder: "#7c3aed",
      },
      creatorHeaderImageUrl: {
        label: "Gambar header",
        description: "URL gambar banner di bagian atas halaman skill Anda",
        placeholder: "https://yoursite.com/banner.jpg",
      },
    },
    response: {
      title: "Profil terbaru",
      description: "Informasi profil setelah diperbarui",
      success: "Pembaruan berhasil",
      message: "Profil Anda sudah diperbarui",
      id: "ID pengguna",
      leadId: "ID prospek",
      isPublic: "Profil publik",
      email: "Alamat email",
      privateName: "Nama privat",
      publicName: "Nama publik",
      locale: "Setelan bahasa",
      isActive: "Status aktif",
      emailVerified: "Email terverifikasi",
      pendingEmail: "Email menunggu konfirmasi",
      emailChangePending:
        "Tinggal satu langkah. Klik tautan yang kami kirim ke {{email}} untuk mengganti alamat. Sementara itu, tetap masuk dengan {{current}}.",
      requireTwoFactor: "Autentikasi dua faktor wajib",
      marketingConsent: "Persetujuan menerima promosi",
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
        totalChanges: "Jumlah perubahan",
        changedFields: "Kolom yang berubah",
        verificationRequired: "Perlu verifikasi",
        lastUpdated: "Terakhir diperbarui",
      },
      nextSteps: "Langkah berikutnya",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
        currentPasswordRequired:
          "Masukkan kata sandi saat ini untuk mengganti alamat email.",
        currentPasswordIncorrect:
          "Kata sandi salah. Alamat email Anda tidak berubah.",
        disposableEmail:
          "Gunakan alamat email tetap. Alamat email sekali pakai tidak bisa digunakan.",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses tidak diizinkan",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Profil pengguna tidak ditemukan",
        detail:
          "Profil yang ingin Anda perbarui tidak ditemukan (pengguna {{userId}})",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data",
        creatorSlugTaken: "Nama kreator itu sudah dipakai. Pilih nama lain.",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      internal: {
        title: "Kesalahan internal",
        description: "Terjadi kesalahan internal pada server",
        detail:
          "Gagal menyimpan profil Anda (pengguna {{userId}}). Rincian kesalahan: {{error}}",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
    },
    success: {
      title: "Berhasil",
      description: "Profil berhasil diperbarui",
      nextSteps: "Saran langkah berikutnya setelah memperbarui profil",
    },
  },
  delete: {
    title: "Hapus akun pengguna",
    titleShort: "Hapus akun",
    description: "Hapus akun Anda secara permanen",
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
        title: "Perlu masuk",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses tidak diizinkan",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Akun pengguna tidak ditemukan",
        detail:
          "Akun yang ingin Anda hapus tidak ditemukan (pengguna {{userId}})",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      billingCancelFailed:
        "Langganan gagal dibatalkan. Akun Anda masih ada karena tagihan akan terus berjalan jika akun langsung dihapus. Coba lagi atau batalkan langganan lewat menu Langganan.",
      internal: {
        title: "Kesalahan internal",
        description: "Terjadi kesalahan internal pada server",
        detail:
          "Gagal menghapus akun Anda (pengguna {{userId}}). Rincian kesalahan: {{error}}",
        retry:
          "Akun gagal dihapus. Coba lagi. Jika masih gagal, hubungi tim dukungan.",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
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
        item: "Kolom yang berubah",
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
    newsletter: {
      title: "Buletin",
      subtitle:
        "Dapatkan kabar lewat email dan tambahan {{bonusCredits}} kredit gratis setiap bulan",
      subtitleNeutral: "Kabar model dan produk baru, langsung ke kotak masuk",
    },
    loadState: {
      loading: "Memuat...",
      profileFailed: "Profil Anda gagal dimuat.",
      creditsFailed: "Saldo gagal dimuat. Ketuk untuk mencoba lagi.",
      retry: "Coba lagi",
    },
    save: "Simpan profil",
    saving: "Menyimpan...",
    editProfile: "Edit profil",
    changePhoto: "Ganti foto",
    cancelEdit: "Batal",
    memberSince: "Bergabung sejak",
    stats: {
      plan: "Paket",
      credits: "Kredit",
      member: "Bergabung sejak",
    },
    profileCard: {
      title: "Profil kreator",
      description: "Identitas publik Anda di platform ini",
    },
    socialCard: {
      title: "Tautan media sosial",
      description: "Hubungkan akun Anda di platform lain",
    },
    emailCard: {
      title: "Daftar pelanggan email Anda",
      description:
        "Ajak orang berlangganan lewat skill dan profil Anda. Kelola sendiri daftar pelanggan tanpa perantara.",
      manage: "Kelola",
    },
    previewCard: {
      title: "Profil publik Anda",
      description: "Tampilan profil bagi orang lain",
    },
    noPreview: "Lengkapi profil untuk melihat pratinjau",
    noSocials: "Belum ada tautan media sosial",
    viewPublicProfile: "Lihat profil publik",
    profileUrl: "Tautan Anda",
    emailDeliveryFailed: {
      title: "Email gagal dikirim",
      description:
        "Kotak masuk {{email}} menolak email kami. Ubah alamat email agar kamu bisa menerima pesan dari kami.",
    },
    verifyNudge: {
      title: "Konfirmasi email Anda",
      description:
        "Kami mengirim tautan ke {{email}}. Anda tetap bisa mengobrol. Konfirmasi alamat agar akun bisa dipulihkan.",
      action: "Kirim ulang tautan",
    },
    pendingEmail: {
      title: "Perubahan email menunggu konfirmasi",
      description:
        "Klik tautan yang kami kirim ke {{email}}. Sementara itu, masuk dengan {{current}}. Simpan lagi untuk mengirim ulang tautan, atau simpan alamat lama untuk membatalkan perubahan.",
    },
    slugWarning:
      "Jika URL ini diubah, tautan lama ke profil Anda akan berhenti berfungsi.",
    bioPreview: "Pratinjau",
    bioEdit: "Edit",
    skills: {
      title: "Skill saya",
      chat: "Mulai obrolan",
      add: "Tambahkan ke koleksi",
      public: "Komunitas",
      showLess: "Tampilkan lebih sedikit",
      hubSubtitle: "{{count}} dipublikasikan",
    },
    appearance: {
      title: "Tampilan",
      sectionHint: "Atur tampilan dan bahasa aplikasi.",
      theme: "Tema",
      themeHint:
        "Terang, gelap, atau ikuti setelan perangkat. Berlaku di seluruh aplikasi.",
      light: "Terang",
      dark: "Gelap",
      system: "Ikuti sistem",
      language: "Bahasa",
      languageHint: "Bahasa antarmuka dan konten.",
    },
    chatPrefs: {
      title: "Obrolan",
      sectionHint: "Atur cara asisten bekerja.",
      searchProvider: "Penelusuran web",
      searchProviderHint: "Mesin pencari yang menangani penelusuran Anda.",
      automation: "Otomatisasi di latar belakang",
      automationHint: "Biarkan AI tetap bekerja saat Anda sedang pergi.",
      on: "Aktif",
      off: "Nonaktif",
    },
    nav: {
      logoutHint: "Keluar dari akun di perangkat ini",
      logout: "Keluar",
      back: "Kembali",
    },
    sections: {
      account: "Akun",
      accountHint: "Paket, tagihan, keamanan, dan data Anda.",
      billingHint: "Paket, kredit, dan alamat tersimpan.",
      security: "Keamanan",
      securityHint: "Jaga keamanan akun Anda.",
      data: "Data dan privasi",
      dataHint: "Kendalikan data Anda.",
      cloudSync: "Sinkronisasi cloud",
      cloudSyncHint: "Sinkronkan chat dengan instans Anda sendiri",
      creatorHint: "Jangkau lebih banyak orang dan tambah penghasilan.",
      basics: "Informasi dasar",
      basicsHint: "Nama, email untuk masuk, dan kabar terbaru.",
      subscription: "Langganan",
      subscriptionHint: "Berlangganan untuk mendapat kredit setiap bulan.",
      manageSubscription: "Kelola",
      noSubscription: "Paket gratis",
      upgrade: "Tingkatkan paket",
      addresses: "Alamat penagihan",
      addressCount: "{{count}} tersimpan",
      addAddress: "Tambah alamat",
      manageAddresses: "Kelola",
      noAddresses: "Belum ada yang tersimpan",
      billing: "Penagihan",
      delivery: "Pengiriman",
      edit: "Edit",
      credits: "Kredit",
      creditsAvailable: "tersedia",
      password: "Kata sandi",
      passwordHint: "Ubah kata sandi",
      sessions: "Sesi aktif",
      emailVerification: "Verifikasi email",
      emailVerifiedHint: "Alamat email Anda sudah dikonfirmasi",
      emailUnverifiedHint:
        "Konfirmasi alamat email Anda. Ketuk untuk mengirim ulang tautan",
      verified: "Terverifikasi",
      unverified: "Belum terverifikasi",
      twoFactor: "Autentikasi dua faktor",
      twoFactorHint: "Minta kode dari aplikasi saat masuk",
      on: "Aktif",
      off: "Nonaktif",
      sessionsHint: "Lihat semua perangkat dan keluarkan perangkat dari akun",
      apiKeys: "Kunci API",
      apiKeysHint:
        "{{modelCount}} model chat untuk kode Anda, Codex, atau Claude Code",
      exportData: "Ekspor data saya",
      exportDataHint: "Unduh salinan semua data yang kami simpan tentang Anda",
      importChats: "Impor obrolan ChatGPT dan Claude",
      importChatsHint:
        "Bawa riwayat obrolan Anda. Lanjutkan obrolan tanpa sensor.",
      creator: "Kreator",
      referral: "Program referal",
      referralHint:
        "Dapatkan penghasilan dari setiap pembayaran hasil referal Anda",
    },
    deleteAccount: {
      dangerZone: "Tindakan berisiko",
      dangerDescription:
        "Profil, obrolan, skill, file, dan kredit akan hilang selamanya.",
      button: "Hapus akun",
      confirmTitle: "Hapus akun Anda secara permanen",
      confirmDescription:
        "Akun dan semua data terkait akan terhapus permanen. Tindakan ini tidak bisa dibatalkan dan data tidak bisa dipulihkan.",
      confirmLabel: 'Ketik "DELETE" untuk mengonfirmasi',
      confirmPlaceholder: "DELETE",
      confirmButton: "Hapus akun saya selamanya",
      cancelButton: "Batal",
      whatGetsDeleted: "Yang akan terhapus",
      items: {
        profile: "Profil Anda beserta semua pengaturan",
        chats: "Semua riwayat dan utas obrolan",
        skills: "Semua skill kustom dan konfigurasinya",
        files: "Semua file dan memori Cortex",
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
      invalid_file_type: "Jenis file tidak valid",
      file_too_large: "File terlalu besar",
    },
    debug: {
      uploadingUserAvatar: "Mengunggah avatar pengguna",
      errorUploadingUserAvatar:
        "Terjadi kesalahan saat mengunggah avatar pengguna",
      deletingUserAvatar: "Menghapus avatar pengguna",
      errorDeletingUserAvatar:
        "Terjadi kesalahan saat menghapus avatar pengguna",
    },
    success: {
      uploaded: "Avatar berhasil diunggah",
      deleted: "Avatar berhasil dihapus",
      nextSteps: {
        visible: "Avatar sekarang tampil di profil Anda",
        update: "Ganti avatar kapan saja dari pengaturan profil",
        default: "Profil Anda sekarang menampilkan avatar bawaan",
        uploadNew: "Unggah avatar baru kapan saja dari pengaturan profil",
      },
    },
    upload: {
      title: "Unggah avatar",
      description: "Unggah gambar avatar profil",
      groups: {
        fileUpload: {
          title: "Unggah file",
          description: "Pilih dan unggah gambar avatar Anda",
        },
      },
      fields: {
        file: {
          label: "Gambar avatar",
          description: "Pilih file gambar untuk avatar profil",
          placeholder: "Pilih file gambar...",
          help: "Unggah file gambar (JPG, PNG, GIF) hingga 5MB",
          validation: {
            maxSize: "Ukuran file harus kurang dari 5MB",
            imageOnly: "Hanya file gambar yang diperbolehkan",
            unsupportedFormat:
              "Format gambar ini tidak didukung. Gunakan JPEG, PNG, WebP, atau GIF.",
          },
        },
      },
      response: {
        title: "Respons unggahan",
        label: "Hasil unggahan",
        description: "Respons unggahan avatar",
        success: "Unggahan berhasil",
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
          description: "File unggahan tidak valid atau rusak",
        },
        unauthorized: {
          title: "Perlu masuk",
          description: "Masuk untuk mengunggah avatar",
        },
        server: {
          title: "Kesalahan server",
          description: "Unggahan avatar gagal diproses",
        },
        internal: {
          title: "Kesalahan internal",
          description: "Terjadi kesalahan internal pada server",
        },
        unknown: {
          title: "Kesalahan tak dikenal",
          description: "Terjadi kesalahan tak terduga saat mengunggah",
        },
        network: {
          title: "Gangguan jaringan",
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
          description: "Ada perubahan yang belum disimpan",
        },
        conflict: {
          title: "Konflik",
          description: "Terjadi konflik saat mengunggah",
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
          title: "Perlu masuk",
          description: "Masuk untuk menghapus avatar",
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
          title: "Kesalahan tak dikenal",
          description: "Terjadi kesalahan tak terduga saat menghapus",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Terjadi gangguan jaringan saat menghapus",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak memiliki izin untuk menghapus avatar ini",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Avatar yang ingin dihapus tidak ditemukan",
        },
        unsaved: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
        conflict: {
          title: "Konflik",
          description: "Terjadi konflik saat menghapus",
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
    description: "Perbarui kata sandi akun secara aman",
    tag: "password-change",
    debug: {
      updatingPassword: "Memperbarui kata sandi",
      errorUpdatingPassword: "Terjadi kesalahan saat memperbarui kata sandi",
      settingPassword: "Menetapkan kata sandi",
      errorSettingPassword: "Terjadi kesalahan saat menetapkan kata sandi",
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
      description: "Masukkan kata sandi saat ini",
      placeholder: "Masukkan kata sandi saat ini",
      help: "Masukkan kata sandi saat ini untuk memverifikasi identitas Anda sebelum mengubahnya",
    },
    newPassword: {
      label: "Kata sandi baru",
      description: "Masukkan kata sandi baru (minimal 8 karakter)",
      placeholder: "Masukkan kata sandi baru",
      help: "Buat kata sandi kuat dengan minimal 8 karakter yang memuat huruf, angka, dan simbol",
    },
    confirmPassword: {
      label: "Konfirmasi kata sandi",
      description: "Konfirmasi kata sandi baru",
      placeholder: "Konfirmasi kata sandi baru",
      help: "Ketik ulang kata sandi baru untuk memastikan penulisannya benar",
    },
    twoFactorCode: {
      label: "Kode autentikasi dua faktor",
      description: "Masukkan kode autentikasi dua faktor jika fitur ini aktif",
      placeholder: "Masukkan kode 2FA",
    },
    response: {
      title: "Respons perubahan kata sandi",
      description: "Respons atas permintaan perubahan kata sandi",
      success: "Kata sandi diubah",
      message: "Pesan status",
      securityTip: "Tips keamanan",
      nextSteps: {
        item: "Langkah berikutnya",
      },
    },
    validation: {
      currentPassword: {
        minLength: "Kata sandi saat ini harus terdiri dari minimal 8 karakter",
      },
      newPassword: {
        minLength: "Kata sandi baru harus terdiri dari minimal 8 karakter",
      },
      confirmPassword: {
        minLength:
          "Konfirmasi kata sandi harus terdiri dari minimal 8 karakter",
      },
      passwords: {
        mismatch: "Kedua kata sandi tidak cocok",
      },
    },
    errors: {
      passwords_do_not_match: "Kedua kata sandi tidak cocok",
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
        description: "Periksa isian Anda lalu coba lagi",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk mengubah kata sandi",
      },
      server: {
        title: "Kesalahan server",
        description: "Kata sandi gagal diperbarui karena kesalahan server",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description:
          "Terjadi kesalahan tak terduga saat memperbarui kata sandi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Sambungan jaringan gagal",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk melakukan tindakan ini",
      },
      notFound: {
        title: "Pengguna tidak ditemukan",
        description: "Akun pengguna tidak ditemukan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan akan hilang",
      },
      conflict: {
        title: "Konflik data",
        description: "Terjadi konflik saat memperbarui kata sandi",
      },
    },
    success: {
      updated: "Kata sandi berhasil diperbarui",
      securityTip: "Aktifkan autentikasi dua faktor agar akun lebih aman",
      nextSteps: {
        logoutOther: "Demi keamanan, semua sesi lain sudah dikeluarkan",
        enable2fa:
          "Pertimbangkan mengaktifkan autentikasi dua faktor agar akun lebih aman",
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
          title: "Kesalahan tak dikenal",
          description:
            "Terjadi kesalahan tak terduga saat memperbarui kata sandi",
        },
      },
    },
  },
  addresses: {
    category: "Alamat pengguna",
    tag: "addresses",

    list: {
      title: "Alamat saya",
      description: "Lihat daftar alamat tersimpan",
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
          title: "Perlu masuk",
          description: "Autentikasi diperlukan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Akses tidak diizinkan",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Alamat tidak ditemukan",
        },
        conflict: { title: "Konflik", description: "Konflik data" },
        network: {
          title: "Gangguan jaringan",
          description: "Terjadi gangguan jaringan",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
        internal: {
          title: "Kesalahan server",
          description: "Kesalahan internal pada server",
        },
        unknown: {
          title: "Kesalahan tak dikenal",
          description: "Terjadi kesalahan yang tidak diketahui",
        },
      },
      success: { title: "Berhasil", description: "Alamat berhasil dimuat" },
    },

    create: {
      title: "Tambah alamat",
      description: "Simpan alamat baru ke akun Anda",
      fields: {
        label: {
          label: "Label",
          description: "Beri nama alamat ini, misalnya Rumah atau Kantor",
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
          label: "Nomor PPN",
          description: "Nomor registrasi PPN Uni Eropa",
          placeholder: "DE123456789",
        },
        taxId: {
          label: "ID pajak",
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
          description: "Apartemen, suite, atau unit (opsional)",
          placeholder: "Suite 4B",
        },
        city: { label: "Kota", description: "Kota", placeholder: "Berlin" },
        region: {
          label: "Negara bagian / wilayah",
          description: "Negara bagian atau wilayah (opsional)",
          placeholder: "Bayern",
        },
        postalCode: {
          label: "Kode pos",
          description: "Kode pos atau ZIP",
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
          title: "Perlu masuk",
          description: "Autentikasi diperlukan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Akses tidak diizinkan",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Pengguna tidak ditemukan",
        },
        conflict: { title: "Konflik", description: "Konflik data" },
        network: {
          title: "Gangguan jaringan",
          description: "Terjadi gangguan jaringan",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
        internal: {
          title: "Kesalahan server",
          description: "Kesalahan internal pada server",
        },
        unknown: {
          title: "Kesalahan tak dikenal",
          description: "Terjadi kesalahan yang tidak diketahui",
        },
      },
      success: {
        title: "Alamat disimpan",
        description: "Alamat sudah ditambahkan ke akun Anda",
      },
      widget: {
        saved: "Alamat disimpan.",
        backToAddresses: "Kembali ke daftar alamat",
      },
    },
  },
  emailChange: {
    subject: "Konfirmasi alamat email baru Anda untuk {{appName}}",
    title: "Konfirmasi alamat email baru",
    previewText: "Satu klik dan {{appName}} akan memakai alamat ini.",
    greeting: "Halo {{name}},",
    body: "Anda meminta penggantian alamat email akun {{appName}} Anda. Konfirmasi alamat email baru Anda untuk menyelesaikan perubahan. Sampai Anda mengonfirmasi, alamat email lama Anda tetap terhubung dengan akun.",
    button: "Konfirmasi alamat email baru",
    expiry:
      "Tautan ini berlaku selama {{days}} hari. Tidak meminta perubahan ini? Abaikan saja email ini. Alamat email Anda saat ini tidak berubah.",
    signoff: "Tim {{appName}}",
    errors: {
      failed: "Gagal menyiapkan email konfirmasi.",
    },
    template: {
      name: "Konfirmasi perubahan email",
      description: "Dikirim ke alamat baru saat pengguna mengganti email",
      category: "Akun",
    },
  },
};
