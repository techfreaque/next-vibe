import type { translations as enTranslations } from "../en";

/**
 * Thread Search API - English Translations
 */

export const translations: typeof enTranslations = {
  category: "Obrolan",
  enums: {
    threadStatus: {
      active: "Aktif",
      archived: "Diarsipkan",
      deleted: "Dihapus",
    },
  },
  tags: {
    threads: "Percakapan",
  },
  search: {
    get: {
      title: "Cari percakapan",
      titleShort: "Cari percakapan",
      description:
        "Gunakan pencarian teks lengkap untuk mencari di judul, pratinjau, dan prompt sistem percakapan",
      container: {
        title: "Pencarian percakapan",
        description: "Cari percakapan berdasarkan tingkat kecocokan",
      },
      query: {
        label: "Kata kunci",
        description:
          "Masukkan kata kunci. Apit frasa dengan tanda kutip dan gunakan operator AND/OR bila perlu.",
        placeholder: "Cari percakapan...",
      },
      sections: {
        pagination: {
          title: "Pengaturan halaman",
          description: "Atur pembagian hasil per halaman",
        },
      },
      page: {
        label: "Halaman",
        description: "Nomor halaman (mulai dari 1)",
      },
      limit: {
        label: "Hasil per halaman",
        description: "Jumlah hasil per halaman (1-100)",
      },
      sortBy: {
        label: "Urutkan menurut",
        description: "Urutkan hasil berdasarkan relevansi atau tanggal",
        options: {
          relevance: "Relevansi",
          date: "Tanggal (terbaru dulu)",
        },
      },
      includeArchived: {
        label: "Sertakan arsip",
        description:
          "Sertakan percakapan yang diarsipkan dalam hasil pencarian",
      },
      response: {
        results: {
          title: "Hasil pencarian",
          description: "Percakapan yang sesuai dengan kata kunci Anda",
          thread: {
            id: {
              label: "ID percakapan",
            },
            title: {
              label: "Judul",
            },
            preview: {
              label: "Pratinjau",
            },
            rank: {
              label: "Skor relevansi",
              description: "Makin tinggi skornya, makin cocok hasilnya",
            },
            headline: {
              label: "Cuplikan",
              description: "Cuplikan dengan kata yang cocok ditandai",
            },
            status: {
              label: "Status",
            },
            createdAt: {
              label: "Dibuat pada",
            },
            updatedAt: {
              label: "Diperbarui pada",
            },
          },
        },
        totalResults: {
          label: "Total hasil",
          description: "Jumlah percakapan yang cocok dengan kata kunci",
        },
      },
      errors: {
        validationFailed: {
          title: "Validasi gagal",
          description: "Parameter pencarian tidak valid",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Gagal terhubung ke server",
        },
        unauthorized: {
          title: "Perlu masuk",
          description: "Masuk untuk mencari percakapan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak memiliki izin untuk mencari percakapan",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Tidak ada percakapan yang ditemukan",
        },
        serverError: {
          title: "Kesalahan server",
          description: "Terjadi kesalahan internal server saat mencari",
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
          description: "Terjadi konflik",
        },
      },
      success: {
        title: "Berhasil",
        description: "Pencarian berhasil",
      },
    },
  },
};
