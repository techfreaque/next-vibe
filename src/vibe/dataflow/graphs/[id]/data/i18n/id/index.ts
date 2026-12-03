import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Vibe Sense",
  tags: { vibeSense: "vibe-sense" },
  get: {
    title: "Rincian graf",
    titleShort: "Data graf",
    description: "Lihat grafik data beserta indikator dan sinyalnya",
    fields: {
      id: { label: "ID graf", description: "UUID graf" },
      resolution: {
        label: "Resolusi",
        description: "Ukuran interval untuk deret waktu",
      },
      cursor: {
        label: "Kursor",
        description:
          "Waktu dari titik data terlama yang sudah dimuat untuk mengambil halaman berikutnya",
      },
    },
    response: {
      graph: {
        id: "ID",
        slug: "Slug",
        name: "Nama",
        description: "Deskripsi",
        ownerType: "Jenis pemilik",
        isActive: "Aktif",
        createdAt: "Dibuat pada",
        config: "Konfigurasi",
      },
      series: {
        nodeId: "ID node",
        timestamp: "Stempel waktu",
        value: "Nilai",
      },
      signals: {
        nodeId: "ID node",
        timestamp: "Stempel waktu",
        fired: "Terpicu",
      },
    },
    widget: {
      loading: "Memuat graf…",
      back: "Kembali",
      active: "Aktif",
      inactive: "Nonaktif",
      nodes: "node",
      trigger: "Pemicu",
      backtest: "Uji historis",
      edit: "Ubah",
      archive: "Arsipkan",
      promote: "Jadikan graf sistem",
      signal: "Sinyal",
      noData: "Tidak ada data dalam rentang ini",
      loadingEarlierData: "Memuat data yang lebih lama…",
    },
    success: {
      title: "Graf berhasil dimuat",
      description: "Data graf berhasil diambil",
    },
    errors: {
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Autentikasi diperlukan",
      },
      forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
      server: { title: "Kesalahan server", description: "Gagal memuat graf" },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      validation: { title: "Validasi gagal", description: "ID tidak valid" },
      notFound: {
        title: "Tidak ditemukan",
        description: "Graf tidak ditemukan",
      },
      conflict: { title: "Konflik", description: "Konflik sumber daya" },
      network: {
        title: "Kesalahan jaringan",
        description: "Permintaan melalui jaringan gagal",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan terlebih dahulu",
      },
    },
  },
};
