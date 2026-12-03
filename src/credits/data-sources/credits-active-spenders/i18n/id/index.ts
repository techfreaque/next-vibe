import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  enums: { who: { signedIn: "Pengguna masuk", guests: "Tamu" } },
  post: {
    titleShort: "Pengguna AI",
    title: "Pengguna AI (masuk, tamu)",
    description:
      "Jumlah orang unik dengan minimal satu pemotongan kredit per interval, termasuk chat incognito: akun yang masuk (tidak termasuk admin) atau perangkat tamu (tidak termasuk bot). Menghitung jumlah orang, bukan kredit.",
    fields: {
      resolution: {
        label: "Resolusi",
        description: "Kerangka waktu perhitungan",
      },
      range: {
        label: "Rentang",
        description: "Rentang waktu kueri",
      },
      lookback: {
        label: "Lookback",
        description: "Bar tambahan sebelum awal rentang",
      },
      who: {
        label: "Siapa",
        description: "Akun yang masuk atau perangkat tamu",
      },
      result: {
        label: "Orang",
        description: "Deret waktu keluaran",
      },
      meta: { label: "Meta", description: "Metadata eksekusi node" },
    },
    success: {
      title: "Deret dihitung",
      description: "Deret waktu dikembalikan",
    },
    errors: {
      unauthorized: {
        title: "Belum terautentikasi",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Diperlukan akses admin",
      },
      server: { title: "Kesalahan server", description: "Kueri gagal" },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      validation: {
        title: "Validasi gagal",
        description: "Parameter permintaan tidak valid",
      },
      notFound: { title: "Tidak ditemukan", description: "Tidak ditemukan" },
      conflict: { title: "Konflik", description: "Konflik" },
      network: {
        title: "Gangguan jaringan",
        description: "Permintaan jaringan gagal",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan terlebih dahulu",
      },
    },
  },
};
