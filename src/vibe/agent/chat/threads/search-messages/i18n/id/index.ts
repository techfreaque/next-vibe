import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    messages: "Pesan",
  },
  search: {
    get: {
      title: "Pencarian pesan global",
      titleShort: "Cari pesan",
      description:
        "Cari pesan di seluruh utas menggunakan pencarian teks lengkap",
      container: {
        title: "Pencarian pesan global",
        description: "Cari pesan di semua utas Anda",
      },
      query: {
        label: "Kata kunci pencarian",
        description: "Teks yang ingin dicari di dalam pesan",
      },
      sections: {
        filters: {
          title: "Filter",
          description: "Filter opsional untuk mempersempit hasil pencarian",
        },
        pagination: {
          title: "Paginasi",
          description: "Pengaturan navigasi halaman",
        },
      },
      rootFolderId: {
        label: "Folder utama",
        description:
          "Batasi pencarian ke jenis folder utama tertentu (private, shared, public, background)",
      },
      role: {
        label: "Peran pesan",
        description:
          "Filter berdasarkan peran pesan (user, assistant, system, tool, error)",
      },
      startDate: {
        label: "Tanggal mulai",
        description: "Hanya sertakan pesan yang dibuat setelah tanggal ini",
      },
      endDate: {
        label: "Tanggal akhir",
        description: "Hanya sertakan pesan yang dibuat sebelum tanggal ini",
      },
      page: {
        label: "Halaman",
        description: "Nomor halaman yang diambil",
      },
      limit: {
        label: "Batas",
        description: "Jumlah hasil per halaman",
      },
      response: {
        results: {
          message: {
            title: "Hasil pesan",
            messageId: {
              content: "ID pesan",
            },
            threadId: {
              content: "ID utas",
            },
            threadTitle: {
              content: "Judul utas",
            },
            role: {
              content: "Peran",
            },
            headline: {
              content: "Cuplikan isi",
            },
            createdAt: {
              content: "Dibuat pada",
            },
            rootFolderId: {
              content: "Folder utama",
            },
          },
        },
        total: {
          content: "Total hasil",
        },
        page: {
          content: "Halaman saat ini",
        },
      },
      errors: {
        validationFailed: {
          title: "Validasi gagal",
          description: "Parameter pencarian yang diberikan tidak valid",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Tidak dapat terhubung ke server",
        },
        unauthorized: {
          title: "Perlu masuk",
          description: "Masuk untuk mencari pesan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak memiliki izin untuk melakukan pencarian ini",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Tidak ada hasil yang cocok dengan kata kunci Anda",
        },
        serverError: {
          title: "Kesalahan server",
          description: "Terjadi kesalahan internal server saat mencari",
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
          description: "Terjadi konflik data",
        },
      },
      success: {
        title: "Berhasil",
        description: "Pencarian pesan global selesai",
      },
    },
  },
};
