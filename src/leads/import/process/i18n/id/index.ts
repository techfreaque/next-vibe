import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  import: {
    process: {
      tag: "Pemrosesan impor",
      post: {
        title: "Proses tugas impor",
        titleShort: "Proses impor",
        description: "Proses tugas impor CSV yang menunggu",
        container: {
          title: "Pengaturan pemrosesan impor",
          description: "Atur parameter pemrosesan impor",
        },
        fields: {
          maxJobsPerRun: {
            label: "Batas tugas per eksekusi",
            description: "Jumlah maksimum tugas yang diproses per eksekusi",
          },
          maxRetriesPerJob: {
            label: "Batas percobaan ulang per tugas",
            description: "Jumlah maksimum percobaan ulang per tugas",
          },
          dryRun: {
            label: "Simulasi",
            description: "Jalankan tanpa mengubah data",
          },
          selfTaskId: {
            label: "ID tugas ini",
            description:
              "ID internal untuk pembersihan otomatis setelah tugas selesai",
          },
        },
        response: {
          jobsProcessed: "Tugas yang diproses",
          totalRowsProcessed: "Jumlah baris yang diproses",
          successfulImports: "Berhasil diimpor",
          failedImports: "Gagal diimpor",
        },
        errors: {
          unauthorized: {
            title: "Perlu autentikasi",
            description: "Perlu autentikasi",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Akses ditolak",
          },
          server: {
            title: "Kesalahan server",
            description: "Gagal memproses impor",
          },
          unknown: {
            title: "Kesalahan tidak dikenal",
            description: "Terjadi kesalahan tidak dikenal",
          },
          validation: {
            title: "Kesalahan validasi",
            description: "Parameter permintaan tidak valid",
          },
        },
        success: {
          title: "Pemrosesan impor selesai",
          description: "Tugas impor berhasil diproses",
        },
      },
    },
  },
};
