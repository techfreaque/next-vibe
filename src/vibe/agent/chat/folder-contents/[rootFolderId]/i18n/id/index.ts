import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Obrolan",
  tags: {
    folderContents: "Isi folder",
  },
  config: {
    folders: {
      private: "Pribadi",
      shared: "Dibagikan",
      public: "Publik",
      background: "Latar belakang",
      incognito: "Samaran",
      remote: "Jarak jauh",
    },
  },
  enums: {
    userRole: {
      public: "Publik",
      customer: "Pelanggan",
      partnerAdmin: "Admin mitra",
      partnerEmployee: "Karyawan mitra",
      admin: "Admin",
    },
    threadStatus: {
      active: "Aktif",
      archived: "Diarsipkan",
      deleted: "Dihapus",
    },
  },
  get: {
    title: "Tampilkan isi folder",
    titleShort: "Isi folder",
    description:
      "Tampilkan gabungan daftar folder dan percakapan pada tingkat folder tertentu",
    rootFolderId: {
      label: "Folder utama",
      description: "Folder utama (pribadi, bersama, publik, dan sebagainya)",
    },
    subFolderId: {
      label: "Subfolder",
      description: "ID subfolder (null untuk tingkat utama)",
    },
    threadIds: {
      label: "ID percakapan",
      description:
        "Saring berdasarkan ID percakapan tertentu (untuk hasil pencarian)",
    },
    response: {
      items: {
        item: {
          type: { content: "Jenis item" },
          sortOrder: { content: "Urutan tampil" },
          // Folder fields
          id: { content: "ID" },
          userId: { content: "ID pengguna" },
          rootFolderId: { content: "Folder utama" },
          name: { content: "Nama" },
          icon: { content: "Ikon" },
          color: { content: "Warna" },
          parentId: { content: "Folder induk" },
          expanded: { content: "Terbuka" },
          canManage: { content: "Boleh mengelola" },
          canCreateThread: { content: "Boleh membuat percakapan" },
          canModerate: { content: "Boleh memoderasi" },
          canDelete: { content: "Boleh menghapus" },
          canManagePermissions: { content: "Boleh mengelola izin" },
          // Thread fields
          title: { content: "Judul percakapan" },
          folderId: { content: "Folder" },
          status: { content: "Status" },
          preview: { content: "Pratinjau" },
          pinned: { content: "Disematkan" },
          archived: { content: "Diarsipkan" },
          canEdit: { content: "Boleh mengedit" },
          canPost: { content: "Boleh memposting" },
          streamingState: { content: "Status streaming" },
          activeShareCount: { content: "Tautan berbagi aktif" },
          lastSharedAt: { content: "Terakhir dibagikan" },
          createdAt: { content: "Dibuat pada" },
          updatedAt: { content: "Diperbarui pada" },
        },
      },
      rootFolderPermissions: {
        title: "Izin folder utama",
        description: "Izin untuk folder utama",
        canCreateThread: { content: "Boleh membuat percakapan" },
        canCreateFolder: { content: "Boleh membuat folder" },
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "ID folder tidak valid",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk melihat isi folder",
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
        title: "Kesalahan server",
        description: "Terjadi kesalahan saat memuat isi folder",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Gagal terhubung ke server",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Masih ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat memproses permintaan Anda",
      },
    },
    success: {
      title: "Berhasil",
      description: "Isi folder berhasil dimuat",
    },
    backButton: {
      label: "Kembali",
    },
  },
};
