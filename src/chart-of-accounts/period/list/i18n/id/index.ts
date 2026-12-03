import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Periode akuntansi",
    titleShort: "Periode",
    description:
      "Tinjau periode akuntansi yang masih terbuka dan yang sudah ditutup sebelum tutup buku bulanan.",
    companyId: {
      label: "Perusahaan",
      description: "Perusahaan yang periode akuntansinya ingin ditampilkan",
      placeholder: "Pilih perusahaan",
    },
    response: {
      periods: "Periode",
      id: "ID",
      name: "Nama",
      startDate: "Mulai",
      endDate: "Akhir",
      status: "Status",
      closedAt: "Tanggal penutupan",
    },
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk melanjutkan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "ID perusahaan tidak valid",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Izin tidak memadai",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memuat periode",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      conflict: { title: "Konflik", description: "Konflik data" },
      network: {
        title: "Kesalahan jaringan",
        description: "Gagal terhubung ke server",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Periode tidak ditemukan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Periode dimuat",
      description: "Periode akuntansi sudah dimuat",
    },
    widget: {
      back: "Kembali",
      loadFailed: "Gagal memuat periode akuntansi",
      retry: "Coba lagi",
      loading: "Memuat periode…",
      empty: "Belum ada periode akuntansi",
      emptyHint:
        "Buka periode sebelum membukukan jurnal atau melakukan tutup buku bulanan.",
      emptyFiltered: "Tidak ada periode yang cocok dengan filter ini",
      emptyFilteredHint:
        "Atur ulang filter status atau perusahaan untuk melihat semua periode.",
      clearFilters: "Tampilkan semua periode",
      allStatuses: "Semua",
      createButton: "Buat periode",
    },
  },
  enums: {
    periodStatus: {
      OPEN: "Terbuka",
      CLOSED: "Ditutup",
      LOCKED: "Terkunci",
    },
  },
  title: "Daftar periode",
  description: "Tampilkan daftar periode akuntansi",
  category: "Daftar akun",
  tag: "Periode",
};
