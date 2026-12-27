import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Modul",
  change: "Ubah modul",
  description: "Pilih modul yang tersedia di instalasi ini.",
  loading: "Memuat modul…",
  enabled: "Aktif",
  disabled: "Nonaktif",
  locked: "Semua modul tersedia di instalasi ini.",
  requiredBy: "Digunakan oleh {{names}}.",
  requires: "Memerlukan {{names}}.",
  background:
    "Pemrosesan pembayaran, pembukuan otomatis, dan tugas wajib tetap berjalan di latar belakang.",
  changeOn: "Mengaktifkan modul ini juga akan mengaktifkan {{names}}.",
  changeOff: "Menonaktifkan modul ini juga akan menonaktifkan {{names}}.",
  apply: "Terapkan perubahan",
  cancel: "Batal",
  reviewFirst: "Periksa modul yang terdampak, lalu konfirmasikan perubahan.",
  changed: "Pengaturan modul telah berubah. Periksa dan coba lagi.",
  unavailable: "Pengaturan modul tidak tersedia.",
  denied:
    "Modul {{module}} sedang nonaktif. Admin dapat mengaktifkannya di Pengaturan > Modul.",
  preview: "Tinjau perubahan",
  modules: {
    invoicing: {
      name: "Pelanggan dan faktur",
      description:
        "Kelola data pelanggan, kirim faktur, dan pantau tagihan yang belum lunas.",
    },
    purchasing: {
      name: "Pembelian dan pengeluaran",
      description:
        "Buat pesanan pembelian, catat tagihan pemasok, dan kelola pengeluaran.",
    },
    accounting: {
      name: "Pembukuan dan pajak",
      description:
        "Pelihara pembukuan, tinjau laporan keuangan, dan siapkan pelaporan pajak.",
    },
    bank: {
      name: "Bank",
      description: "Impor transaksi, cocokkan mutasi rekening, dan kelola kas.",
    },
    stock: {
      name: "Stok dan produk",
      description: "Atur produk, pantau persediaan, dan catat pergerakan stok.",
    },
    pointOfSale: {
      name: "Kasir",
      description: "Terima pembayaran dan catat penjualan di kasir.",
    },
    projects: {
      name: "Proyek",
      description: "Rencanakan proyek, bagikan tugas, dan catat waktu kerja.",
    },
    people: {
      name: "Karyawan",
      description: "Kelola data karyawan, cuti, dan jadwal kerja.",
    },
    assets: {
      name: "Aset",
      description: "Kelola daftar aset dan pantau penyusutannya.",
    },
    sales: {
      name: "Penjualan dan kontrak",
      description: "Pantau peluang penjualan, kontrak pelanggan, dan komisi.",
    },
    marketing: {
      name: "Buletin dan calon pelanggan",
      description:
        "Kelola daftar email, kirim buletin, dan tindak lanjuti calon pelanggan.",
    },
    support: {
      name: "Dukungan dan email",
      description:
        "Tanggapi permintaan bantuan dan kelola kotak masuk bersama.",
    },
    documents: {
      name: "Dokumen",
      description: "Simpan dan temukan dokumen perusahaan.",
    },
    ai: {
      name: "Chat AI",
      description: "Mengobrol dengan AI, siapkan asisten, dan buat media.",
    },
    reports: {
      name: "Laporan",
      description: "Tinjau kinerja usaha, anggaran, dan tren keuangan.",
    },
  },
};
