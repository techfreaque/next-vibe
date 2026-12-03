import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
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

  patch: {
    title: "Perbarui folder",
    titleShort: "Perbarui folder",
    description: "Perbarui folder yang sudah ada",
    container: {
      title: "Perbarui folder",
      description: "Ubah properti folder",
    },
    id: {
      label: "ID folder",
      description: "ID unik folder yang ingin diperbarui",
    },
    sections: {
      updates: {
        title: "Pembaruan folder",
        description: "Kolom yang akan diperbarui",
      },
    },
    name: {
      label: "Nama",
      description: "Nama folder",
    },
    icon: {
      label: "Ikon",
      description: "Nama ikon dari Lucide atau Simple Icons",
    },
    color: {
      label: "Warna",
      description: "Kode warna hex sebagai penanda visual",
    },
    parentId: {
      label: "Folder induk",
      description:
        "Pindahkan folder ke induk lain (null untuk tingkat teratas)",
    },
    expanded: {
      label: "Terbuka",
      description: "Apakah folder ditampilkan terbuka di antarmuka",
    },
    sortOrder: {
      label: "Urutan",
      description: "Urutan pengurutan folder",
    },
    pinned: {
      label: "Disematkan",
      description: "Sematkan folder ini di bagian atas bilah samping",
    },
    rolesView: {
      label: "Peran lihat",
      description: "Peran yang dapat melihat folder ini",
    },
    rolesManage: {
      label: "Peran kelola",
      description: "Peran yang dapat mengelola pengaturan folder",
    },
    rolesCreateThread: {
      label: "Peran buat utas",
      description: "Peran yang dapat membuat utas di folder ini",
    },
    rolesPost: {
      label: "Peran kirim pesan",
      description: "Peran yang dapat mengirim pesan",
    },
    rolesModerate: {
      label: "Peran moderasi",
      description: "Peran yang dapat memoderasi konten",
    },
    rolesAdmin: {
      label: "Peran admin",
      description: "Peran dengan akses administratif penuh",
    },
    response: {
      folder: {
        id: {
          content: "ID",
        },
        updatedAt: {
          content: "Terakhir diperbarui",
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
        title: "Kesalahan server",
        description: "Terjadi kesalahan saat memperbarui folder",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan yang tidak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Masih ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Sudah ada folder dengan nama itu",
      },
    },
    success: {
      title: "Berhasil",
      description: "Folder berhasil diperbarui",
    },
    backButton: {
      label: "Kembali",
    },
    submitButton: {
      label: "Perbarui",
      loadingText: "Memperbarui...",
    },
  },
};
