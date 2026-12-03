import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Obrolan",
  tags: {
    threads: "Percakapan",
    permissions: "Izin akses",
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
  dialog: {
    title: "Izin akses percakapan: {{threadTitle}}",
  },
  get: {
    title: "Ambil izin akses percakapan",
    titleShort: "Akses percakapan",
    description: "Ambil daftar moderator untuk percakapan tertentu",
    container: {
      title: "Izin akses percakapan",
      description: "Lihat dan kelola izin akses percakapan",
    },
    threadId: {
      label: "ID percakapan",
      description: "Pengenal unik percakapan",
    },
    response: {
      title: "Izin akses percakapan",
      rolesView: {
        label: "Peran yang boleh melihat",
        description: "Peran yang boleh melihat percakapan ini",
      },
      rolesEdit: {
        label: "Peran yang boleh mengedit",
        description: "Peran yang boleh mengedit pengaturan percakapan",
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
        description: "Daftar ID pengguna yang boleh memoderasi percakapan ini",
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
        description:
          "Terjadi gangguan jaringan saat memuat izin akses percakapan",
      },
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Masuk untuk melihat izin akses percakapan",
      },
      forbidden: {
        title: "Akses ditolak",
        description:
          "Anda tidak punya izin untuk melihat pengaturan akses percakapan ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Percakapan yang diminta tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memuat izin akses percakapan",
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
    backButton: {
      label: "Kembali",
    },
    success: {
      title: "Berhasil",
      description: "Izin akses percakapan berhasil dimuat",
    },
  },
  patch: {
    title: "Perbarui izin akses percakapan",
    titleShort: "Akses percakapan",
    description: "Perbarui daftar moderator untuk percakapan tertentu",
    container: {
      title: "Perbarui izin akses percakapan",
      description: "Ubah izin akses percakapan",
    },
    threadId: {
      label: "ID percakapan",
      description: "Pengenal unik percakapan yang akan diperbarui",
    },
    rolesView: {
      label: "Peran yang boleh melihat",
      description: "Peran yang boleh melihat percakapan ini",
    },
    rolesEdit: {
      label: "Peran yang boleh mengedit",
      description: "Peran yang boleh mengedit pengaturan percakapan",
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
        description: "Daftar ID pengguna yang boleh memoderasi percakapan ini",
      },
    },
    response: {
      title: "Izin akses yang diperbarui",
      rolesView: {
        label: "Peran yang boleh melihat",
        description: "Peran yang boleh melihat percakapan ini",
      },
      rolesEdit: {
        label: "Peran yang boleh mengedit",
        description: "Peran yang boleh mengedit pengaturan percakapan",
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
        content: "Izin akses percakapan berhasil diperbarui",
      },
      moderatorIds: {
        title: "Moderator saat ini",
        description: "Daftar moderator terbaru untuk percakapan ini",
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
          "Terjadi gangguan jaringan saat memperbarui izin akses percakapan",
      },
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Masuk untuk memperbarui izin akses percakapan",
      },
      forbidden: {
        title: "Akses ditolak",
        description:
          "Anda tidak punya izin untuk memperbarui pengaturan akses percakapan ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Percakapan yang diminta tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memperbarui izin akses percakapan",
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
    backButton: {
      label: "Kembali",
    },
    submitButton: {
      label: "Simpan izin akses",
      loadingText: "Menyimpan…",
    },
    success: {
      title: "Berhasil",
      description: "Izin akses percakapan berhasil diperbarui",
    },
  },
};
