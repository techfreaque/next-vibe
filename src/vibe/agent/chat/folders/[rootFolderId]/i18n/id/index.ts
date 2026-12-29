import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  standardFolders: {
    dreams: "Mimpi",
    autopilot: "Autopilot",
    mama: "Mama",
    subagents: "Subagen",
  },
  category: "Obrolan",
  tags: {
    folders: "Folder",
  },
  enums: {
    userRole: {
      public: "Publik",
      customer: "Pelanggan",
      partnerAdmin: "Admin mitra",
      partnerEmployee: "Staf mitra",
      admin: "Admin",
    },
  },
  widget: {
    config: {
      foldersShort: {
        private: "Pribadi",
        shared: "Dibagikan",
        public: "Publik",
        incognito: "Samaran",
        cron: "Latar belakang",
        support: "Dukungan",
        remote: "Jarak jauh",
      },
    },
    folderList: {
      menu: "Tindakan folder",
      newChatInFolder: "Obrolan baru di folder",
      moveUp: "Geser ke atas",
      moveDown: "Geser ke bawah",
      newSubfolder: "Subfolder baru",
      managePermissions: "Kelola izin",
      projectSettings: "Pengaturan proyek",
      renameFolder: "Ganti nama folder",
      moveToFolder: "Pindahkan ke folder",
      deleteFolder: "Hapus folder",
      deleteDialog: {
        title: "Hapus folder",
        description: 'Hapus "{{folderName}}"?',
      },
      pinned: "Disematkan",
      pin: "Sematkan",
      unpin: "Lepas sematan",
      today: "Hari ini",
      lastWeek: "7 hari terakhir",
      lastMonth: "30 hari terakhir",
      older: "Lebih lama",
      showMore: "Tampilkan lagi",
    },
    renameFolder: {
      title: "Ganti nama folder",
    },
    moveFolder: {
      title: "Pindahkan folder",
    },
    newFolder: {
      title: "Buat folder baru",
    },
    project: {
      dialogTitle: "Pengaturan proyek",
    },
    permissions: {
      folderTitle: "Izin folder",
    },
    accessModal: {
      title: "Perlu akun",
      privateTitle: "Utas pribadi",
      sharedTitle: "Utas bersama",
      publicTitle: "Forum publik",
      incognitoTitle: "Mode samaran",
      backgroundTitle: "Utas latar belakang",
      remoteTitle: "Utas jarak jauh",
      privateExplanation:
        "Utas pribadi adalah ruang Anda untuk mengobrol dengan AI. Kami menyimpan semua obrolan Anda dengan aman di server dan menyinkronkannya otomatis di semua perangkat Anda.",
      sharedExplanation:
        "Buat utas bersama dan bagikan lewat tautan aman. Gunakan untuk bekerja sama atau bertukar ide dengan tim dan teman.",
      publicExplanation:
        "Di Forum Publik, orang dan AI bisa bicara bebas. Anda pilih sendiri apa yang ingin dibaca. Kami hanya menghapus konten yang melanggar hukum atau ketentuan kami. Bagikan ide, uji sudut pandang, dan ikut berdiskusi tanpa sensor.",
      incognitoExplanation:
        "Riwayat mode samaran tetap di browser dan terpisah dari akun Anda. Pesan melewati server kami menuju penyedia AI agar Anda mendapat balasan. Kami tidak menyimpan pesan itu. Media yang dihasilkan disimpan sementara untuk keperluan teknis.",
      backgroundExplanation:
        "Subagen dan agen terjadwal menaruh hasil kerjanya di sini. Anda bisa terus mengobrol selagi mereka bekerja.",
      remoteExplanation: "Temukan obrolan dari instans yang terhubung di sini.",
      requiresAccount: "Buat akun atau masuk untuk membuka {{folderName}}.",
      loginButton: "Masuk",
      signupButton: "Buat akun",
      close: "Tutup",
    },
    actions: {
      rename: "Ganti nama",
      moveToFolder: "Pindahkan ke folder",
      pin: "Sematkan",
      unpin: "Lepas sematan",
    },
    threadList: {
      deleteDialog: {
        title: "Hapus utas",
        description: 'Hapus "{{title}}"?',
      },
    },
    sharedThread: {
      noLinks: "Belum dibagikan. Ketuk untuk berbagi.",
      linkCount: "{{count}} tautan aktif",
      shareAction: "Bagikan",
      moveToShared: "Pindahkan ke folder Dibagikan",
    },
    common: {
      cancel: "Batal",
      delete: "Hapus",
      noChatsFound: "Belum ada utas",
      noResults: "Tidak ada utas yang cocok",
      searchThreads: "Cari percakapan",
      closeSearch: "Tutup pencarian",
      searchPlaceholder: "Cari...",
      privateChats: "Utas pribadi",
      sharedChats: "Utas bersama",
      publicChats: "Utas publik",
      incognitoChats: "Utas samaran",
      backgroundChats: "Utas latar belakang",
      remoteChats: "Utas jarak jauh",
      newChat: "Utas baru",
      newPrivateChat: "Utas pribadi",
      newSharedChat: "Utas bersama",
      newPublicChat: "Utas publik",
      newIncognitoChat: "Utas samaran",
      newPrivateFolder: "Folder pribadi baru",
      newSharedFolder: "Folder bersama baru",
      newPublicFolder: "Folder publik baru",
      newIncognitoFolder: "Folder samaran baru",
      newFolder: "Folder baru",
    },
  },
  errors: {
    not_implemented_on_native:
      "{{method}} belum tersedia di aplikasi native. Gunakan versi web untuk tindakan ini.",
  },
  config: {
    folders: {
      private: "Pribadi",
      shared: "Dibagikan",
      public: "Publik",
      background: "Latar belakang",
      incognito: "Samaran",
      support: "Dukungan",
      remote: "Jarak jauh",
    },
  },
  get: {
    title: "Ambil folder",
    titleShort: "Folder",
    description: "Ambil semua folder di bawah folder utama ini",
    rootFolderId: {
      label: "Folder utama",
      description:
        "Folder utama yang akan diambil (private, shared, public, background, incognito)",
    },
    container: {
      title: "Rincian folder",
      description: "Lihat informasi folder",
    },
    id: {
      label: "ID folder",
      description: "ID unik folder",
    },
    response: {
      title: "Folder",
      description: "Daftar folder beserta izinnya",
      rootFolderPermissions: {
        title: "Izin folder utama",
        description: "Izin untuk folder utama",
        canCreateThread: {
          content: "Boleh membuat utas",
        },
        canCreateFolder: {
          content: "Boleh membuat folder",
        },
      },
      folders: {
        folder: {
          id: { content: "ID" },
          userId: { content: "ID pengguna" },
          name: { content: "Nama" },
          icon: { content: "Ikon" },
          color: { content: "Warna" },
          parentId: { content: "Folder induk" },
          expanded: { content: "Terbuka" },
          sortOrder: { content: "Urutan" },
          rootFolderId: {
            content: "Folder utama",
          },
          canManage: {
            content: "Boleh mengelola",
          },
          canCreateThread: {
            content: "Boleh membuat utas",
          },
          canModerate: {
            content: "Boleh memoderasi",
          },
          canDelete: {
            content: "Boleh menghapus",
          },
          canManagePermissions: {
            content: "Boleh mengelola izin",
          },
          createdAt: {
            content: "Waktu dibuat",
          },
          updatedAt: {
            content: "Waktu diperbarui",
          },
        },
      },
      folder: {
        title: "Folder",
        id: {
          content: "ID",
        },
        userId: {
          content: "ID pengguna",
        },
        name: {
          content: "Nama",
        },
        icon: {
          content: "Ikon",
        },
        color: {
          content: "Warna",
        },
        parentId: {
          content: "Folder induk",
        },
        expanded: {
          content: "Terbuka",
        },
        sortOrder: {
          content: "Urutan",
        },
        metadata: {
          content: "Metadata",
        },
        createdAt: {
          content: "Waktu dibuat",
        },
        updatedAt: {
          content: "Waktu diperbarui",
        },
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "ID folder yang diberikan tidak valid",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk melihat folder",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk melihat folder ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Folder yang diminta tidak ditemukan",
      },
      server: {
        title: "Gangguan server",
        description: "Terjadi kesalahan saat memuat folder",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Gagal tersambung ke server",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat memproses permintaan Anda",
      },
    },
    success: {
      title: "Berhasil",
      description: "Folder berhasil dimuat",
    },
  },
  patch: {
    title: "Perbarui folder",
    description: "Perbarui folder yang ada",
    container: {
      title: "Perbarui folder",
      description: "Ubah properti folder",
    },
    id: {
      label: "ID folder",
      description: "ID unik folder yang akan diperbarui",
    },
    sections: {
      updates: {
        title: "Perubahan folder",
        description: "Kolom yang akan diperbarui",
      },
    },
    name: {
      label: "Nama",
      description: "Nama folder",
    },
    icon: {
      label: "Ikon",
      description: "Nama ikon Lucide atau Simple Icons",
    },
    color: {
      label: "Warna",
      description: "Kode warna heksadesimal agar mudah dibedakan",
    },
    parentId: {
      label: "Folder induk",
      description: "Pindahkan folder ke induk lain (null untuk tingkat utama)",
    },
    expanded: {
      label: "Terbuka",
      description: "Menentukan apakah isi folder terbuka di antarmuka",
    },
    sortOrder: {
      label: "Urutan",
      description: "Urutan untuk menyortir folder",
    },
    metadata: {
      label: "Metadata",
      description: "Metadata tambahan folder",
    },
    rolesView: {
      label: "Peran yang boleh melihat",
      description: "Peran yang boleh melihat folder ini",
    },
    rolesManage: {
      label: "Peran yang boleh mengelola",
      description: "Peran yang boleh mengelola pengaturan folder",
    },
    rolesCreateThread: {
      label: "Peran pembuat utas",
      description: "Peran yang boleh membuat utas di folder ini",
    },
    rolesPost: {
      label: "Peran pengirim pesan",
      description: "Peran yang boleh mengirim pesan",
    },
    rolesModerate: {
      label: "Peran moderator",
      description: "Peran yang boleh memoderasi konten",
    },
    rolesAdmin: {
      label: "Peran admin",
      description: "Peran dengan akses administratif penuh",
    },
    response: {
      title: "Folder yang diperbarui",
      description: "Rincian folder yang diperbarui",
      folder: {
        title: "Folder",
        id: {
          content: "ID",
        },
        userId: {
          content: "ID pengguna",
        },
        name: {
          content: "Nama",
        },
        icon: {
          content: "Ikon",
        },
        color: {
          content: "Warna",
        },
        parentId: {
          content: "Folder induk",
        },
        expanded: {
          content: "Terbuka",
        },
        sortOrder: {
          content: "Urutan",
        },
        metadata: {
          content: "Metadata",
        },
        createdAt: {
          content: "Waktu dibuat",
        },
        updatedAt: {
          content: "Waktu diperbarui",
        },
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Data yang diberikan tidak valid",
        circularReference:
          "Folder tidak bisa menjadi induk bagi dirinya sendiri",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk memperbarui folder",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk memperbarui folder ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Folder yang diminta tidak ditemukan",
      },
      server: {
        title: "Gangguan server",
        description: "Terjadi kesalahan saat memperbarui folder",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Gagal tersambung ke server",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Sudah ada folder dengan nama ini",
      },
    },
    success: {
      title: "Berhasil",
      description: "Folder berhasil diperbarui",
    },
  },
  delete: {
    title: "Hapus folder",
    description: "Hapus folder beserta seluruh isinya",
    container: {
      title: "Hapus folder",
      description: "Hapus folder secara permanen",
    },
    id: {
      label: "ID folder",
      description: "ID unik folder yang akan dihapus",
    },
    response: {
      title: "Hasil penghapusan",
      description: "Konfirmasi penghapusan folder",
      success: {
        content: "Berhasil",
      },
      deletedFolderId: {
        content: "ID folder yang dihapus",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "ID folder yang diberikan tidak valid",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk menghapus folder",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk menghapus folder ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Folder yang diminta tidak ditemukan",
      },
      server: {
        title: "Gangguan server",
        description: "Terjadi kesalahan saat menghapus folder",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Gagal tersambung ke server",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description:
          "Folder yang masih memiliki konten aktif tidak bisa dihapus",
      },
    },
    success: {
      title: "Berhasil",
      description: "Folder berhasil dihapus",
    },
  },
  post: {
    errors: {
      forbidden: {
        title: "Akses ditolak",
        incognitoNotAllowed: "Mode samaran tidak mendukung folder",
      },
      unauthorized: {
        title: "Perlu masuk",
      },
      server: {
        title: "Gangguan server",
      },
    },
  },
};
