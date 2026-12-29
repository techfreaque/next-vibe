import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "AI Anda serahkan kerja ke Claude Code: {{appName}}",
    description:
      "Tool coding-agent membuat AI menyerahkan perubahan kode ke Claude Code atau OpenCode: headless atau live di terminal yang melapor balik. Kini lintas instance.",
    imageAlt: "Coding agent interaktif: Claude Code di jendela terminal",
    keywords:
      "coding agent, Claude Code, OpenCode, terminal AI, MCP complete-task, AI self-hosted, next-vibe, {{appName}}",
  },
  hero: {
    backToBlog: "Kembali ke blog",
    readTime: "5 menit baca",
    title: "AI Anda membuka terminal dan menyerahkan tugasnya ke Claude Code.",
    subtitle:
      "AI chat membicarakan kode. Coding agent mengubahnya. Tool coding-agent menghubungkan keduanya, dan di mode interaktif Anda melihat pekerjaannya berlangsung di jendela terminal sungguhan.",
  },
  intro: {
    p1: "Anda minta AI memperbaiki tes yang gagal. Ia bisa menjelaskan perbaikannya. Ia tidak bisa mengedit repo Anda, menjalankan test suite dan mengulang sampai hijau. Claude Code dan OpenCode bisa.",
    p2: "Tool coding-agent menyerahkan tugas ke salah satunya, di mesin tempat kode berada, lalu membawa hasilnya kembali ke percakapan Anda.",
  },
  modes: {
    title: "Dua mode",
    intro: "Pilih kirim-lalu-ambil atau pantau-dan-arahkan.",
    batch: {
      label: "Bawaan",
      title: "Batch",
      body: "Berjalan headless. Mengumpulkan semua yang dicetak agent dan mengembalikannya ke percakapan. Tanpa batas waktu. Beri nama, lalu kamu bisa mengiriminya pesan, menghentikannya, atau melanjutkannya nanti.",
    },
    interactive: {
      label: "Pantau dan arahkan",
      title: "Interaktif",
      body: "Membuka jendela terminal sungguhan dengan sesi live. Ikuti prosesnya, jawab pertanyaannya, ubah arahnya. Tanpa batas waktu. Hasilnya masuk ke thread Anda saat sesi melapor balik.",
    },
  },
  handBack: {
    title: "Bagaimana hasilnya kembali",
    intro:
      "Sesi terminal adalah proses terpisah. Begini cara jawabannya tetap masuk ke thread yang benar.",
    step1Title: "AI Anda memanggil tool",
    step1Body: "Dengan prompt Anda dan mode interaktif dinyalakan.",
    step2Title: "Task yang terlacak dibuat",
    step2Body: "Thread menunggu task itu, bukan terminalnya.",
    step3Title: "Jendela terminal terbuka",
    step3Body:
      "Terminal di macOS, $TERMINAL Anda atau emulator pertama yang ditemukan di Linux, konsol PowerShell baru di Windows.",
    step4Title: "Agent menerima instruksinya",
    step4Body:
      "Prompt membawa satu baris tambahan: setelah selesai, panggil complete-task di server MCP instance ini dengan ID task ini.",
    step5Title: "Hasilnya masuk ke thread Anda",
    step5Body: "complete-task mengirim output dan percakapan berlanjut.",
    codeCaption:
      "Baris yang ditambahkan ke setiap prompt Claude Code interaktif:",
  },
  whatsNew: {
    title: "Baru: kini jalan lintas instance",
    intro:
      "Thea di cloud kini bisa meminta Hermes di mesin Anda menjalankan sesi coding.",
    item1:
      "Di instance remote, sesi berjalan sebagai task latar belakang yang terlacak, jadi tidak ada yang terblokir selama Anda bekerja di terminal.",
    item2:
      "Saat sesi melapor lewat complete-task, hasil sebenarnya diteruskan kembali ke instance yang meminta.",
    item3:
      "Di Windows, terbuka jendela konsol sungguhan. Perintahnya ditulis dulu ke skrip PowerShell, jadi prompt dengan tanda kutip, kurung kurawal atau baris baru tetap utuh.",
    item4:
      "Sesi yang diluncurkan oleh mesin lokal boleh melapor untuk task apa pun milik instance-nya sendiri.",
    item5:
      "Tidak ada tugas untuk dilapori? Pemanggil diberi tahu bahwa jendelanya sudah terbuka, dan hasilnya tetap di terminal.",
  },
  tryIt: {
    title: "Coba",
    p1: "Tool ini khusus admin dan ada di instance self-hosted: ia menjalankan CLI coding dengan izin penuh di folder proyek Anda. Claude Code atau OpenCode harus terpasang dan sudah login di mesin itu.",
    p2: "Lalu minta lewat chat atau panggil langsung dari terminal:",
  },
  cta: {
    title: "Biarkan AI Anda turun tangan.",
    subtitle:
      "Self-host next-vibe, login ke Claude Code sekali, dan biarkan AI Anda merilis perubahan kode di mesinnya sendiri.",
    selfHost: "Panduan self-host",
    framework: "Jelajahi next-vibe",
  },
};
