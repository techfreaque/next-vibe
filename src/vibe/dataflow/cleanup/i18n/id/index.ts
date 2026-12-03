import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Vibe Sense",
  tags: { vibeSense: "vibe-sense" },
  cleanup: {
    name: "Pembersihan Vibe Sense",
    description: "Hapus titik data lama dan akhiri masa berlaku cache snapshot",
  },
  graphRunner: {
    name: "Pelaksana graf Vibe Sense",
    description:
      "Jalankan semua graf pipeline yang sudah waktunya berjalan sesuai jadwal cron",
  },
  post: {
    title: "Pembersihan Vibe Sense",
    titleShort: "Pembersihan Sense",
    description:
      "Hapus titik data yang sudah melewati masa simpan dan akhiri masa berlaku snapshot",
    response: {
      nodesProcessed: "Node diproses",
      totalDeleted: "Baris dihapus",
      snapshotsDeleted: "Snapshot dihapus",
      graphsChecked: "Graf diperiksa",
      graphsExecuted: "Graf dijalankan",
    },
    success: {
      title: "Pembersihan selesai",
      description: "Pembersihan berdasarkan kebijakan retensi selesai",
    },
    errors: {
      unauthorized: {
        title: "Belum terautentikasi",
        description: "Autentikasi diperlukan",
      },
      forbidden: { title: "Akses ditolak", description: "Perlu akses admin" },
      server: {
        title: "Kesalahan server",
        description: "Pembersihan gagal",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      validation: {
        title: "Validasi gagal",
        description: "Permintaan tidak valid",
      },
      notFound: { title: "Tidak ditemukan", description: "Tidak ditemukan" },
      conflict: { title: "Konflik", description: "Konflik" },
      network: {
        title: "Kesalahan jaringan",
        description: "Permintaan gagal karena gangguan jaringan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan terlebih dahulu",
      },
    },
  },
};
