import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Pemantau peristiwa sandbox Whop",
  titleShort: "Pemantau peristiwa sandbox Whop",
  description: "Teruskan peristiwa sandbox Whop ke webhook lokal.",
  tags: {
    whop: "Whop",
    cli: "CLI",
    webhook: "Webhook",
  },
  form: {
    fields: {
      checkouts: {
        label: "ID checkout",
        description:
          "Pulihkan hanya ID checkout yang disebutkan, dipisahkan dengan koma.",
      },
      command: {
        label: "Perintah",
      },
      events: {
        label: "Jenis peristiwa",
        description:
          "Daftar opsional peristiwa Whop yang dipisahkan dengan koma.",
      },
      port: {
        label: "Port lokal",
        description: "Port server pengembangan.",
      },
    },
  },
  errors: {
    validation: {
      title: "Opsi tidak valid",
      description:
        "Pilih jenis peristiwa Whop yang didukung dan pisahkan dengan koma.",
    },
    network: {
      title: "Koneksi gagal",
      description: "Data sandbox Whop tidak dapat diambil (HTTP {{status}}).",
    },
    unauthorized: {
      title: "Harus masuk",
      description: "Gunakan server pengembangan dan kredensial sandbox Whop.",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Gunakan server pengembangan dan kredensial sandbox Whop.",
    },
    notFound: {
      title: "Pemantau tidak tersedia",
      description: "Atur WHOP_SANDBOX_API_KEY dan WHOP_SANDBOX_WEBHOOK_SECRET.",
    },
    serverError: {
      title: "Pemantau gagal",
      description: "Status pemantau Whop lokal tidak dapat diperbarui.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Status pemantau Whop lokal tidak dapat diperbarui.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Pemantauan selesai",
    },
    conflict: {
      title: "Pemantau sudah berjalan",
      description: "Pemantau Whop sudah berjalan pada port {{port}}.",
    },
    sandboxOnly: "Gunakan server pengembangan dan kredensial sandbox Whop.",
    credentials: "Atur WHOP_SANDBOX_API_KEY dan WHOP_SANDBOX_WEBHOOK_SECRET.",
    events:
      "Pilih jenis peristiwa Whop yang didukung dan pisahkan dengan koma.",
    running: "Pemantau Whop sudah berjalan pada port {{port}}.",
    state: "Status pemantau Whop lokal tidak dapat diperbarui.",
    account: "Akun sandbox Whop tidak dapat dibaca (HTTP {{status}}).",
    poll: "Data sandbox Whop tidak dapat diambil (HTTP {{status}}).",
  },
  success: {
    title: "Pemantauan selesai",
    description: "Pemantauan sandbox Whop dihentikan.",
  },
  status: {
    filtered: "Checkout sandbox Whop yang dipilih dipantau pada port {{port}}.",
    conflict:
      "Beberapa checkout sandbox yang sudah dibayar perlu ditinjau sebelum dipulihkan: {{checkouts}}.",
    started: "Sandbox Whop dipantau pada port {{port}}.",
    snapshots:
      "Sandbox Whop dipantau pada port {{port}} melalui pembayaran dan keanggotaan (pendaftaran atau pembacaan webhook: HTTP {{status}}).",
    stopped: "Pemantauan sandbox Whop dihentikan.",
    missingBody:
      "Isi kiriman Whop tidak dapat dibaca. Pembayaran dan keanggotaan sedang diperiksa.",
    event: "{{event}} {{id}} → HTTP {{status}}",
    unreachable: "{{event}} {{id}} → tidak ada konfirmasi dari webhook lokal",
  },
};
