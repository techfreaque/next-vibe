// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/id";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widget: {
    selectEndpoint: "Pilih endpoint…",
    searchEndpoints: "Cari endpoint…",
    value: "{{value}}",
    selectEndpointHint: "Pilih endpoint untuk mengatur parameternya.",
    resolvingEndpoint: "Mencari endpoint…",
    preCallsDescription:
      "Alat dipanggil sebelum prompt dikirim. Hasilnya ditambahkan sebagai konteks.",
    addPreCall: "Tambah panggilan awal",
    preCalls: "Panggilan awal",
    instructions: "Instruksi",
    instructionsTooltip: "Instruksi sistem pengganti",
    preCallsTooltip: "Pemanggilan alat sebelum prompt dikirim",
    more: "Lainnya",
    moreTooltip: "Opsi lanjutan",
    emptyState: {
      title: "Pilih skill atau favorit untuk memulai",
      description:
        "Gunakan pilihan di bawah untuk memilih skill atau memuat favorit tersimpan. Model dipilih otomatis.",
    },
    noResponse: "Tidak ada respons",
    cli: {
      submitting: "…",
      promptPrefix: "› ",
      skillPrefix: "skill ",
      promptHint:
        "Enter untuk kirim · Esc untuk keluar · Tab untuk pindah kolom",
      promptPlaceholder: "Masukkan prompt…",
      skillLabel: "skill: {{skill}}",
    },
  },
  models: { names: modelTranslations.names },
};
