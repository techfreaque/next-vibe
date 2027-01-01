import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pengguna",

  roles: {
    widget: {
      added: "Peran diberikan: {{role}}",
      removed: "Peran dicabut: {{role}}",
      removeWarning:
        "Pada permintaan berikutnya, pengguna kehilangan semua izin dari peran ini.",
      addHint: "Berlaku pada permintaan pengguna berikutnya.",
    },
    post: {
      title: "Tambahkan peran pengguna",
      titleShort: "Tambah peran",
      description: "Berikan peran kepada akun pengguna tertentu",
      container: {
        title: "Tambah peran",
        description: "Pilih peran yang ingin diberikan kepada pengguna ini",
      },
      id: {
        label: "Pengguna",
        description: "Pengenal unik pengguna yang akan menerima peran",
        placeholder: "Masukkan ID pengguna...",
      },
      role: {
        label: "Peran",
        description: "Peran yang akan diberikan kepada pengguna",
        placeholder: "Pilih peran...",
      },
      submit: {
        label: "Tambah peran",
      },
      response: {
        roleId: {
          content: "ID penetapan peran",
        },
        userId: {
          content: "ID pengguna",
        },
        assignedRole: {
          content: "Peran yang diberikan",
        },
      },
      errors: {
        unauthorized: {
          title: "Belum masuk",
          description: "Masuk untuk mengelola peran pengguna",
        },
        validation: {
          title: "Validasi gagal",
          description: "Masukkan ID pengguna dan peran yang valid",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Hanya administrator yang bisa mengelola peran pengguna",
        },
        notFound: {
          title: "Pengguna tidak ditemukan",
          description: "Pengguna yang dimaksud tidak ditemukan",
          detail: "Tidak ada pengguna dengan ID {{userId}}.",
        },
        conflict: {
          title: "Peran sudah diberikan",
          description: "Pengguna ini sudah memiliki peran tersebut",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Server tidak bisa dihubungi",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Perubahan yang belum disimpan akan hilang",
        },
        server: {
          title: "Kesalahan server",
          description: "Peran gagal ditambahkan karena kesalahan server",
          detail: "Peran {{role}} gagal diberikan kepada pengguna {{userId}}.",
        },
        unknown: {
          title: "Kesalahan tidak dikenal",
          description:
            "Terjadi kesalahan yang tidak terduga saat menambahkan peran",
        },
      },
      success: {
        title: "Peran ditambahkan",
        description: "Peran sudah diberikan kepada pengguna",
      },
    },
    delete: {
      title: "Cabut peran pengguna",
      titleShort: "Cabut peran",
      description: "Cabut peran dari akun pengguna tertentu",
      container: {
        title: "Cabut peran",
        description: "Pilih peran yang ingin dicabut dari pengguna ini",
      },
      id: {
        label: "Pengguna",
        description: "Pengenal unik pengguna yang perannya akan dicabut",
        placeholder: "Masukkan ID pengguna...",
      },
      role: {
        label: "Peran",
        description: "Peran yang akan dicabut dari pengguna",
        placeholder: "Pilih peran...",
      },
      submit: {
        label: "Cabut peran",
      },
      response: {
        success: {
          content: "Peran dicabut",
        },
      },
      errors: {
        unauthorized: {
          title: "Belum masuk",
          description: "Masuk untuk mengelola peran pengguna",
        },
        validation: {
          title: "Validasi gagal",
          description: "Masukkan ID pengguna dan peran yang valid",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Hanya administrator yang bisa mengelola peran pengguna",
        },
        notFound: {
          title: "Pengguna tidak ditemukan",
          description: "Pengguna yang dimaksud tidak ditemukan",
          detail: "Tidak ada pengguna dengan ID {{userId}}.",
        },
        conflict: {
          title: "Konflik",
          description:
            "Peran masih menjadi dependensi sehingga tidak bisa dicabut",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Server tidak bisa dihubungi",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Perubahan yang belum disimpan akan hilang",
        },
        server: {
          title: "Kesalahan server",
          description: "Peran gagal dicabut karena kesalahan server",
          detail: "Peran {{role}} gagal dicabut dari pengguna {{userId}}.",
        },
        unknown: {
          title: "Kesalahan tidak dikenal",
          description:
            "Terjadi kesalahan yang tidak terduga saat mencabut peran",
        },
      },
      success: {
        title: "Peran dicabut",
        description: "Peran sudah dicabut dari pengguna",
      },
    },
  },
  enums: {
    userRole: {
      public: "Publik",
      customer: "Pelanggan",
      partnerAdmin: "Admin mitra",
      partnerEmployee: "Karyawan mitra",
      admin: "Admin",
      cliOff: "CLI dinonaktifkan",
      cliAuthBypass: "CLI tanpa autentikasi",
      aiToolOff: "Alat AI dinonaktifkan",
      aiAsksFirst: "AI bertanya dulu",
      webOff: "Web dinonaktifkan",
      mcpOff: "MCP dinonaktifkan",
      mcpVisible: "MCP terlihat",
      productionOff: "Produksi dinonaktifkan",
      skillOff: "Skill dinonaktifkan",
    },
  },
};
