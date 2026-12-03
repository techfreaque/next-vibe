import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tools: {
    category: "Alat MCP",
    tags: {
      mcp: "MCP",
    },
    get: {
      title: "Tampilkan daftar alat MCP",
      description: "Ambil semua alat MCP yang tersedia untuk pengguna saat ini",
      fields: {
        name: "Nama alat",
        description: "Deskripsi",
        inputSchema: "Skema masukan",
      },
      response: {
        title: "Daftar alat MCP",
        description: "Daftar alat MCP yang tersedia",
      },
      errors: {
        validation: {
          title: "Validasi gagal",
          description: "Parameter permintaan tidak valid",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Gagal terhubung ke server",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Autentikasi diperlukan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak punya izin untuk mengakses sumber daya ini",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Sumber daya tidak ditemukan",
        },
        server: {
          title: "Kesalahan server",
          description: "Terjadi kesalahan internal pada server",
        },
        unknown: {
          title: "Kesalahan tidak dikenal",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
        conflict: {
          title: "Konflik",
          description: "Konflik sumber daya terdeteksi",
        },
      },
      success: {
        title: "Berhasil",
        description: "Daftar alat berhasil diambil",
      },
    },
  },
  execute: {
    category: "Eksekusi MCP",
    tags: {
      mcp: "MCP",
    },
    post: {
      title: "Jalankan alat MCP",
      titleShort: "Server MCP",
      description: "Jalankan alat MCP berdasarkan nama dengan argumen",
      fields: {
        title: "Parameter eksekusi alat",
        description: "Parameter untuk menjalankan alat",
        name: {
          title: "Nama alat",
          description:
            "Nama alat yang akan dijalankan (misalnya core:system:db:ping)",
          placeholder: "core:system:db:ping",
        },
        arguments: {
          title: "Argumen",
          description: "Argumen alat dalam bentuk pasangan kunci dan nilai",
          placeholder: "{}",
        },
      },
      response: {
        title: "Hasil eksekusi alat",
        description: "Hasil dari menjalankan alat",
        result: {
          content: {
            type: "Jenis konten",
            text: "Konten",
          },
          isError: "Ada kesalahan",
        },
      },
      errors: {
        validation: {
          title: "Validasi gagal",
          description: "Nama atau argumen alat tidak valid",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Gagal terhubung ke server",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Autentikasi diperlukan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak punya izin untuk menjalankan alat ini",
        },
        notFound: {
          title: "Alat tidak ditemukan",
          description: "Alat yang dimaksud tidak ada",
        },
        server: {
          title: "Kesalahan server",
          description: "Alat gagal dijalankan",
        },
        unknown: {
          title: "Kesalahan tidak dikenal",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
        conflict: {
          title: "Konflik",
          description: "Konflik sumber daya terdeteksi",
        },
      },
      success: {
        title: "Berhasil",
        description: "Alat berhasil dijalankan",
      },
    },
  },
  serve: {
    category: "Server MCP",
    tags: {
      mcp: "MCP",
    },
    post: {
      title: "Jalankan server MCP",
      titleShort: "Server MCP",
      description: "Jalankan server Model Context Protocol",
      response: {
        title: "Status server MCP",
        description: "Status server MCP",
      },
      errors: {
        validation: {
          title: "Validasi gagal",
          description: "Parameter permintaan tidak valid",
        },
        server: {
          title: "Kesalahan server",
          description: "Server MCP gagal dijalankan",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Autentikasi diperlukan",
        },
      },
      success: {
        title: "Berhasil",
        description: "Server MCP berhasil dijalankan",
      },
    },
  },
  registry: {
    toolNotFound: "Alat tidak ditemukan",
    endpointNotFound: "Endpoint tidak ditemukan",
    permissionDenied: "Izin ditolak",
    toolExecutionFailed: "Alat gagal dijalankan",
  },
};
