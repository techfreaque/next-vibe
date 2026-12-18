import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Bild",
    crop: "Zuschneiden",
    ai: "KI",
  },
  post: {
    title: "Bild zuschneiden",
    titleShort: "Bild zuschneiden",
    dynamicTitle: "Auf {{ratio}} zuschneiden",
    description:
      "Schneidet ein Bild zu und ändert die Größe, ohne KI. Kostenlos. Übergib inputMediaUrl: die exakte imageUrl eines Bildes, das hier erstellt oder von diesem Nutzer hochgeladen wurde (externe Links werden abgelehnt). Optionale Schritte in dieser Reihenfolge: 1) einen Ausschnitt mit x, y (obere linke Ecke, Standard 0), cropWidth und cropHeight in Pixeln des Originals. 2) aspectRatio als B:H (z. B. 9:16) und/oder targetWidth/targetHeight (bis 8192). fit bestimmt, wie die neue Form entsteht: crop (Standard) beschneidet die Ränder gleichmäßig und behält die Mitte, pad zeigt das ganze Bild und füllt den Rest mit background (#rrggbb, #rrggbbaa oder transparent), stretch skaliert Breite und Höhe getrennt. Eine Zielseite allein behält die Form. format webp (Standard) oder png. Gibt imageUrl, width, height, sourceWidth und sourceHeight zurück. Kopiere den Pfad Zeichen für Zeichen aus einer imageUrl oder fileUrl, die dir gezeigt wurde; tippe oder rekonstruiere nie eine Datei-ID.",
    inputMediaUrl: {
      label: "Bild",
      description:
        "Link zu einem deiner Bilder: in deinen Chats oder im Studio erstellt oder hochgeladen.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    x: {
      label: "Links (x)",
      description: "Pixel vom linken Rand bis zum Ausschnitt. Standard 0.",
    },
    y: {
      label: "Oben (y)",
      description: "Pixel vom oberen Rand bis zum Ausschnitt. Standard 0.",
    },
    cropWidth: {
      label: "Ausschnittbreite",
      description: "Breite des Ausschnitts in Pixeln des Originals.",
    },
    cropHeight: {
      label: "Ausschnitthöhe",
      description: "Höhe des Ausschnitts in Pixeln des Originals.",
    },
    aspectRatio: {
      label: "Seitenverhältnis",
      description: "Neue Form als Breite:Höhe, zum Beispiel 9:16 oder 4:5.",
      placeholder: "9:16",
    },
    fit: {
      label: "Anpassung",
      description:
        "Wie die neue Form entsteht: Ränder abschneiden, Rand ergänzen oder strecken.",
      options: {
        crop: "Ränder abschneiden (Mitte bleibt)",
        pad: "Rand ergänzen",
        stretch: "Strecken",
      },
    },
    targetWidth: {
      label: "Endbreite",
      description: "Exakte Breite in Pixeln. Allein folgt die Höhe der Form.",
    },
    targetHeight: {
      label: "Endhöhe",
      description: "Exakte Höhe in Pixeln. Allein folgt die Breite der Form.",
    },
    background: {
      label: "Randfarbe",
      description:
        "Füllt den Rand bei fit pad: #rrggbb, #rrggbbaa oder transparent.",
      placeholder: "#000000",
    },
    format: {
      label: "Dateiformat",
      description:
        "PNG behält jedes Pixel. WebP-Dateien sind deutlich kleiner.",
      options: {
        png: "PNG",
        webp: "WebP",
      },
    },
    backButton: {
      label: "Zurück",
    },
    submitButton: {
      label: "Bild zuschneiden",
      loadingText: "Wird zugeschnitten...",
    },
    response: {
      imageUrl: "Zugeschnittenes Bild",
      width: "Breite in Pixeln",
      height: "Höhe in Pixeln",
      sourceWidth: "Originalbreite",
      sourceHeight: "Originalhöhe",
    },
    errors: {
      validation_failed: {
        title: "Prüf deine Eingabe",
        description:
          "Gib einen Bildlink an. Größen sind ganze Pixel, das Verhältnis sieht aus wie 9:16.",
      },
      network_error: {
        title: "Netzwerkfehler",
        description: "Der Server ist nicht erreichbar.",
      },
      unauthorized: {
        title: "Anmeldung nötig",
        description: "Melde dich an, um Bilder zuzuschneiden.",
      },
      forbidden: {
        title: "Nicht erlaubt",
        description: "Du darfst dieses Tool nicht nutzen.",
      },
      not_found: {
        title: "Bild nicht gefunden",
        description: "Das Bild existiert nicht oder gehört nicht dir.",
      },
      server_error: {
        title: "Serverfehler",
        description: "Beim Zuschneiden ist etwas schiefgegangen.",
      },
      unknown_error: {
        title: "Unbekannter Fehler",
        description: "Das Bild konnte nicht zugeschnitten werden.",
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
        "Das Bild ließ sich nicht öffnen. Nutze die exakte imageUrl eines Bildes, das du hier erstellt oder hochgeladen hast.",
      imageNotStoredHere:
        "Das Bild ließ sich nicht öffnen: In diesem Chat ist keine Datei mit dieser ID gespeichert. Deine hier gespeicherten Bilder, neueste zuerst:\n{{files}}\nKopiere einen dieser Pfade exakt.",
      notAnImage:
        "Diese Datei ist kein PNG-, JPEG-, WebP-, GIF- oder AVIF-Bild oder hat mehr als {{megapixels}} Megapixel.",
      fileTooLarge: "Das Bild ist größer als {{limit}} MB.",
      badRatio:
        "{{ratio}} ist kein Seitenverhältnis. Schreib es als Breite:Höhe, zum Beispiel 9:16.",
      boxIncomplete:
        "Ein Ausschnitt braucht cropWidth und cropHeight (x und y sind standardmäßig 0).",
      boxOutside:
        "Der Ausschnitt ragt über den Bildrand. Das Bild hat {{width}} x {{height}} Pixel: x + cropWidth und y + cropHeight müssen darin bleiben.",
      ratioConflict:
        "targetWidth und targetHeight ergeben eine andere Form als aspectRatio. Sende nur eins davon oder passende Werte.",
      tooLarge:
        "Das Ergebnis wäre auf einer Seite größer als {{limit}} Pixel. Das Bild hat {{width}} x {{height}} Pixel.",
      cropFailed:
        "Das Bild ließ sich nicht zuschneiden. Versuch es noch einmal.",
      storeFailed:
        "Das zugeschnittene Bild konnte nicht gespeichert werden. Versuch es noch einmal.",
    },
    success: {
      title: "Bild zugeschnitten",
      description: "Dein zugeschnittenes Bild ist fertig.",
    },
  },
  widget: {
    size: "{{width}} x {{height}} px",
    from: "aus {{width}} x {{height}} px",
    free: "Kostenlos",
    download: "Herunterladen",
    open: "In voller Größe öffnen",
    cropping: "Dein Bild wird zugeschnitten...",
  },
};
