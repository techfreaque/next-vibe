import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Obrolan",
  tags: {
    messages: "Pesan",
  },
  search: {
    get: {
      title: "Cari pesan",
      titleShort: "Cari pesan",
      description: "Cari pesan dalam satu utas dengan pencarian teks lengkap",
      container: {
        title: "Pencarian pesan",
        description: "Cari pesan dalam utas ini",
      },
      threadId: {
        label: "ID utas",
        description: "ID utas tempat pencarian",
      },
      query: {
        label: "Kata kunci",
        description: "Teks yang ingin dicari dalam pesan",
      },
      sections: {
        pagination: {
          title: "Paginasi",
          description: "Pengaturan navigasi halaman",
        },
      },
      page: {
        label: "Halaman",
        description: "Nomor halaman yang ingin dimuat",
      },
      limit: {
        label: "Batas",
        description: "Jumlah hasil per halaman",
      },
      response: {
        results: {
          message: {
            title: "Pesan",
            id: {
              content: "ID pesan",
            },
            content: {
              content: "Isi",
            },
            role: {
              content: "Peran",
            },
            rank: {
              content: "Skor relevansi",
            },
            headline: {
              content: "Cuplikan",
            },
            createdAt: {
              content: "Waktu dibuat",
            },
          },
        },
        totalCount: {
          content: "Jumlah hasil",
        },
      },
      errors: {
        validationFailed: {
          title: "Validasi gagal",
          description: "Parameter pencarian tidak valid",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Tidak dapat terhubung ke server",
        },
        unauthorized: {
          title: "Akses ditolak",
          description: "Masuk untuk mencari pesan",
        },
        forbidden: {
          title: "Akses ditolak",
          description:
            "Anda tidak memiliki izin untuk mencari pesan dalam utas ini",
        },
        notFound: {
          title: "Utas tidak ditemukan",
          description: "Utas tersebut tidak ada atau Anda tidak memiliki akses",
        },
        serverError: {
          title: "Kesalahan server",
          description: "Terjadi kesalahan internal server saat mencari pesan",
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
      },
      success: {
        title: "Berhasil",
        description: "Pencarian pesan selesai",
      },
    },
  },
};
