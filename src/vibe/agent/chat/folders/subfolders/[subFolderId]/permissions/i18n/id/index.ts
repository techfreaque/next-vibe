import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Obrolan",
  tags: {
    folders: "Folder",
    permissions: "Izin akses",
  },
  get: {
    title: "Ambil izin akses folder",
    titleShort: "Akses folder",
    description: "Ambil daftar moderator untuk folder tertentu",
    noData: "Tidak ada data",
    edit: "Edit",
    about: "Tentang izin akses",
    inheritFromParent: "Mengikuti izin folder induk",
    container: {
      title: "Izin akses folder",
      description: "Lihat dan kelola izin akses folder",
    },
    id: {
      label: "ID folder",
      description: "Pengenal unik folder",
    },
    response: {
      title: "Izin akses folder",
      rolesView: {
        label: "Peran yang boleh melihat",
        description: "Peran yang boleh melihat folder ini",
      },
      rolesManage: {
        label: "Peran pengelola",
        description: "Peran yang boleh mengelola pengaturan folder",
      },
      rolesCreateThread: {
        label: "Peran yang boleh membuat percakapan",
        description: "Peran yang boleh membuat percakapan di folder ini",
      },
      rolesPost: {
        label: "Peran yang boleh mengirim pesan",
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
      moderatorIds: {
        title: "ID moderator",
        description: "Daftar ID pengguna yang boleh memoderasi folder ini",
        content: "ID pengguna",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Data yang dimasukkan tidak valid",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan saat memuat izin akses folder",
      },
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Masuk untuk melihat izin akses folder",
      },
      forbidden: {
        title: "Akses ditolak",
        description:
          "Anda tidak punya izin untuk melihat pengaturan akses folder ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Folder yang diminta tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memuat izin akses folder",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal",
      },
      unsaved: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik dengan keadaan saat ini",
      },
    },
    success: {
      title: "Berhasil",
      description: "Izin akses folder berhasil dimuat",
    },
    backButton: { label: "Kembali" },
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
  patch: {
    title: "Perbarui izin akses folder",
    titleShort: "Akses folder",
    description: "Perbarui daftar moderator untuk folder tertentu",
    container: {
      title: "Perbarui izin akses folder",
      description: "Ubah izin akses folder",
    },
    id: {
      label: "ID folder",
      description: "Pengenal unik folder yang akan diperbarui",
    },
    rolesView: {
      label: "Peran yang boleh melihat",
      description: "Peran yang boleh melihat folder ini",
    },
    rolesManage: {
      label: "Peran pengelola",
      description: "Peran yang boleh mengelola pengaturan folder",
    },
    rolesCreateThread: {
      label: "Peran yang boleh membuat percakapan",
      description: "Peran yang boleh membuat percakapan di folder ini",
    },
    rolesPost: {
      label: "Peran yang boleh mengirim pesan",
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
    permissions: {
      title: "Pembaruan izin akses",
      moderatorIds: {
        label: "ID moderator",
        description: "Daftar ID pengguna yang boleh memoderasi folder ini",
      },
    },
    response: {
      title: "Izin akses yang diperbarui",
      rolesView: {
        label: "Peran yang boleh melihat",
        description: "Peran yang boleh melihat folder ini",
      },
      rolesManage: {
        label: "Peran pengelola",
        description: "Peran yang boleh mengelola pengaturan folder",
      },
      rolesCreateThread: {
        label: "Peran yang boleh membuat percakapan",
        description: "Peran yang boleh membuat percakapan di folder ini",
      },
      rolesPost: {
        label: "Peran yang boleh mengirim pesan",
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
      message: {
        content: "Izin akses folder berhasil diperbarui",
      },
      moderatorIds: {
        title: "Moderator saat ini",
        description: "Daftar moderator terbaru untuk folder ini",
        content: "ID pengguna",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "ID moderator yang dimasukkan tidak valid",
      },
      network: {
        title: "Gangguan jaringan",
        description:
          "Terjadi gangguan jaringan saat memperbarui izin akses folder",
      },
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Masuk untuk memperbarui izin akses folder",
      },
      forbidden: {
        title: "Akses ditolak",
        description:
          "Anda tidak punya izin untuk memperbarui pengaturan akses folder ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Folder yang diminta tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memperbarui izin akses folder",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal",
      },
      unsaved: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik dengan keadaan saat ini",
      },
    },
    success: {
      title: "Berhasil",
      description: "Izin akses folder berhasil diperbarui",
    },
    backButton: { label: "Kembali" },
    submitButton: {
      label: "Perbarui izin akses",
      loadingText: "Memperbarui...",
    },
  },
};
