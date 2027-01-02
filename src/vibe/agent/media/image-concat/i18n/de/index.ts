import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Bild",
    concat: "Kombinieren",
    ai: "KI",
  },
  post: {
    title: "Bilder kombinieren",
    titleShort: "Bilder kombinieren",
    dynamicTitle: "{{count}} Bilder kombinieren",
    description:
      "Mach aus mehreren Bildern eines: nebeneinander, übereinander oder als Raster. Kostenlos.",
    aiDescription:
      "Kombiniert 2 bis 12 Bilder in der angegebenen Reihenfolge zu einem Bild: nebeneinander (layout horizontal, Standard), untereinander (vertical) oder in Zeilen und Spalten (grid, optional columns). Alle Bilder werden auf die Höhe (horizontal, grid) bzw. Breite (vertical) des kleinsten gebracht; nichts wird beschnitten. Optional gap in Pixeln (0-400) und background als #rrggbb, #rrggbbaa oder transparent (Standard #000000). format webp (Standard), jpeg oder png. Übergib imageUrls: die exakten imageUrl-Werte von Bildern, die hier erstellt oder von diesem Nutzer hochgeladen wurden (oder ein öffentlicher https-Link; fremde Dateien werden abgelehnt). Ohne KI, kostenlos. Das Ergebnis taugt als einzelne inputMediaUrl für generate_image. Gibt imageUrl, width, height und imageCount zurück. Kopiere Dateipfade Zeichen für Zeichen aus einer imageUrl, videoUrl, audioUrl oder fileUrl, die dir gezeigt wurde; tippe oder rekonstruiere nie eine Datei-ID.",
    imageUrls: {
      label: "Bilder in Reihenfolge",
      description:
        "Ein Bildlink pro Zeile, das erste Bild links bzw. oben. Nur eigene Bilder: Dateien, die du in deinen Chats oder im Studio erstellt oder hochgeladen hast. Ein öffentlicher https-Link geht auch.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    layout: {
      label: "Anordnung",
      description:
        "Nebeneinander, untereinander oder als Raster. Alle Bilder bekommen dieselbe Höhe (untereinander: dieselbe Breite).",
      options: {
        horizontal: "Nebeneinander",
        vertical: "Untereinander",
        grid: "Raster",
      },
    },
    columns: {
      label: "Spalten im Raster",
      description:
        "Bilder pro Zeile im Raster. Leer: möglichst quadratisch (4 Bilder = 2 x 2).",
    },
    gap: {
      label: "Abstand (px)",
      description: "Abstand zwischen den Bildern, 0 bis 400 Pixel.",
    },
    background: {
      label: "Hintergrund",
      description:
        "Verwende für Abstände und leere Rasterfelder #rgb, #rrggbb, #rrggbbaa oder transparent.",
      placeholder: "#000000",
    },
    format: {
      label: "Dateiformat",
      description:
        "PNG behält jedes Pixel. WebP-Dateien sind deutlich kleiner. JPEG lässt sich überall öffnen.",
      options: {
        png: "PNG",
        webp: "WebP",
        jpeg: "JPEG",
      },
    },
    backButton: {
      label: "Zurück",
    },
    submitButton: {
      label: "Bilder kombinieren",
      loadingText: "Wird kombiniert...",
    },
    response: {
      imageUrl: "Kombiniertes Bild",
      width: "Breite in Pixeln",
      height: "Höhe in Pixeln",
      imageCount: "Kombinierte Bilder",
    },
    errors: {
      validation_failed: {
        title: "Prüf deine Bilder",
        description:
          "Gib 2 bis 12 Bildlinks und eine gültige Anordnung, Abstand und Hintergrundfarbe an.",
      },
      network_error: {
        title: "Netzwerkfehler",
        description: "Der Server ist nicht erreichbar.",
      },
      unauthorized: {
        title: "Anmeldung nötig",
        description: "Melde dich an, um Bilder zu kombinieren.",
      },
      forbidden: {
        title: "Nicht erlaubt",
        description: "Du darfst dieses Tool nicht nutzen.",
      },
      not_found: {
        title: "Bild nicht gefunden",
        description: "Eines der Bilder existiert nicht oder gehört nicht dir.",
      },
      server_error: {
        title: "Serverfehler",
        description: "Beim Kombinieren der Bilder ist etwas schiefgegangen.",
      },
      unknown_error: {
        title: "Unbekannter Fehler",
        description: "Die Bilder konnten nicht kombiniert werden.",
      },
      unsaved_changes: {
        title: "Ungespeicherte Änderungen",
        description: "Speichere zuerst deine Änderungen.",
      },
      conflict: {
        title: "Konflikt",
        description: "Eine andere Anfrage hat das gleichzeitig geändert.",
      },
      imageUnavailable:
        "Bild {{position}} ließ sich nicht öffnen. Nutze die exakte imageUrl eines Bildes, das du hier erstellt oder hochgeladen hast.",
      notAnImage:
        "Bild {{position}} ist kein PNG-, JPEG-, WebP-, GIF- oder AVIF-Bild oder hat mehr als {{megapixels}} Megapixel.",
      fileTooLarge: "Bild {{position}} ist größer als {{limit}} MB.",
      tooLarge:
        "Mit diesem Abstand wird das kombinierte Bild zu groß. Wähl einen kleineren Abstand oder weniger Bilder.",
      combineFailed:
        "Die Bilder ließen sich nicht kombinieren. Versuch es noch einmal.",
      storeFailed:
        "Das kombinierte Bild konnte nicht gespeichert werden. Versuch es noch einmal.",
    },
    success: {
      title: "Bilder kombiniert",
      description: "Deine Bilder sind jetzt eine Datei.",
    },
  },
  widget: {
    images: "{{count}} Bilder",
    size: "{{width}} x {{height}} px",
    free: "Kostenlos",
    download: "Herunterladen",
    open: "In voller Größe öffnen",
    combining: "Deine Bilder werden kombiniert...",
  },
};
