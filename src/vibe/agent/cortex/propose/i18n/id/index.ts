import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Usulkan Perubahan",
    titleShort: "Usulan",
    description:
      "Tunjukkan kepada pengguna file mana yang ingin Anda ubah, pindahkan, atau hapus sebelum melakukannya. Diperlukan untuk menghapus atau memindahkan file yang tidak disebut pengguna, atau untuk mengubah lebih dari lima file seperti itu. Setelah pengguna setuju, lakukan perubahan dengan alat yang biasa.",
    dynamicTitle: "Disetujui: {{count}} file",
    plannedTitle: "Ubah {{count}} file",
    status: { loading: "Menunggu...", done: "Disetujui" },
    tags: { cortex: "Cortex" },
    fields: {
      changes: {
        label: "File",
        description:
          "Setiap file yang ingin Anda ubah, pindahkan, atau hapus, dengan path lengkap dan beberapa kata tentang apa yang terjadi padanya. File baru tidak perlu persetujuan.",
      },
    },
    submitButton: { label: "Setujui", loadingText: "Menyimpan..." },
    response: {
      approved: { content: "File yang disetujui" },
      note: {
        content: "Catatan",
        text: "Pengguna sudah menyetujui file ini. Lakukan perubahannya sekarang.",
      },
    },
    action: { change: "Ubah", delete: "Hapus", move: "Pindahkan" },
    notConfirmed:
      "Hanya pengguna yang bisa menyetujui daftar ini. Tidak ada yang diubah. Kalau tugas ini diberikan oleh asisten lain, akhiri dengan daftar file dan perubahannya supaya ia bisa mengusulkannya di chat pengguna.",
    errors: {
      validation: {
        title: "Periksa daftarnya",
        description: "Daftar file tidak ada atau tidak valid.",
      },
      network: {
        title: "Offline",
        description: "Server tidak bisa dihubungi.",
      },
      unauthorized: { title: "Belum masuk", description: "Masuk dulu." },
      forbidden: {
        title: "Tidak diizinkan",
        description: "Ini tidak bisa dilakukan di sini.",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "File itu tidak ada.",
      },
      server: {
        title: "Kesalahan server",
        description: "Ada yang rusak. Coba lagi.",
      },
      unknown: { title: "Kesalahan", description: "Ada yang tidak beres." },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan atau buang dulu.",
      },
      conflict: {
        title: "Konflik",
        description: "File sudah berubah sementara itu.",
      },
    },
    success: {
      title: "Disetujui",
      description: "Asisten boleh melakukan perubahan ini.",
    },
  },
};
