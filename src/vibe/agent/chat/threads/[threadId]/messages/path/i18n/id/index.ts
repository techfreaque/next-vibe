import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Obrolan",
  tags: {
    messages: "Pesan",
  },
  config: {
    folders: {
      private: "Chat privat",
      shared: "Chat bersama",
      public: "Chat publik",
      incognito: "Chat samaran",
      background: "Utas latar belakang",
      remote: "Chat jarak jauh",
    },
  },
  get: {
    title: "Muat jalur percakapan",
    titleShort: "Jalur pesan",
    description: "Ambil pesan di sepanjang jalur percakapan tertentu",
    container: {
      title: "Jalur percakapan",
      description: "Pesan dalam cabang percakapan yang dipilih",
    },
    threadId: {
      label: "ID utas",
      description: "ID utas yang jalurnya ingin diambil",
    },
    rootFolderId: {
      label: "Folder utama",
      description: "Folder utama utas (untuk perutean di klien)",
    },
    leafMessageId: {
      label: "ID pesan ujung cabang",
      description:
        "ID pesan di ujung terdalam cabang yang ingin ditampilkan. Kosongkan untuk memakai pesan terbaru.",
    },
    before: {
      label: "ID pesan acuan",
      description:
        "Muat sebagian riwayat sebelum ID pesan ini (paginasi berbasis kursor)",
    },
    response: {
      title: "Pesan dalam jalur",
      description: "Pesan dalam jalur percakapan",
      messages: {
        message: {
          title: "Pesan",
          id: {
            content: "ID pesan",
          },
          threadId: {
            content: "ID utas",
          },
          role: {
            content: "Peran",
          },
          content: {
            content: "Konten",
          },
          parentId: {
            content: "ID pesan induk",
          },
          sequenceId: {
            content: "ID urutan",
          },
          authorId: {
            content: "ID penulis",
          },
          authorName: {
            content: "Nama penulis",
          },
          isAI: {
            content: "Dari AI",
          },
          model: {
            content: "Model",
          },
          skill: {
            content: "Skill",
          },
          errorType: {
            content: "Jenis kesalahan",
          },
          errorMessage: {
            content: "Pesan kesalahan",
          },
          errorCode: {
            content: "Kode kesalahan",
          },
          metadata: {
            content: "Metadata",
          },
          upvotes: {
            content: "Suara setuju",
          },
          downvotes: {
            content: "Suara tidak setuju",
          },
          searchVector: {
            content: "Vektor pencarian",
          },
          createdAt: {
            content: "Waktu dibuat",
          },
          updatedAt: {
            content: "Waktu diperbarui",
          },
        },
      },
      hasOlderHistory: {
        content: "Ada riwayat lebih lama",
      },
      hasNewerMessages: {
        content: "Ada pesan yang lebih baru",
      },
      resolvedLeafMessageId: {
        content: "ID pesan ujung cabang yang dipilih",
      },
      oldestLoadedMessageId: {
        content: "ID pesan terlama yang dimuat",
      },
      compactionBoundaryId: {
        content: "ID batas pemadatan",
      },
      newerChunkAnchorId: {
        content: "ID acuan untuk bagian pesan yang lebih baru",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      unauthorized: {
        title: "Akses tidak sah",
        description: "Masuk untuk melihat jalur percakapan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk melihat jalur percakapan ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Utas tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal server",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik",
      },
      threadNotFound: {
        title: "Utas tidak ditemukan",
        description: "Utas yang diminta tidak ada",
      },
      noRootMessage: {
        title: "Pesan awal tidak ada",
        description: "Utas ini tidak memiliki pesan awal",
      },
      getFailed: {
        title: "Gagal dimuat",
        description: "Gagal mengambil jalur percakapan",
      },
    },
    success: {
      title: "Berhasil",
      description: "Jalur percakapan berhasil dimuat",
    },
  },
};

export default translations;
