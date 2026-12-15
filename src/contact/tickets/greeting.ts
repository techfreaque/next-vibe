/**
 * Ticket reply mails open with a salutation of their own. Support often
 * writes one as the first line of the reply too, which printed it twice
 * ("Hallo Flow," twice). A reply that already opens with a salutation line
 * suppresses the template's.
 */

const SALUTATION_START =
  /^\s*(?:hallo|hi|hey|hello|dear|guten\s+(?:tag|morgen|abend)|moin|servus|hej|hola|buenas|bonjour|salut|ciao|buongiorno|buonasera|cze[sś][cć]|dzie[nń]\s+dobry|ahoj|dobr[yý]\s+de[nň]|ol[aá]|halo|selamat|namaste|नमस्ते|नमस्कार)\b/i;

/** True when the first non-empty line of the body is a short salutation line. */
export function bodyOpensWithGreeting(body: string): boolean {
  const firstLine = body.split("\n").find((line) => line.trim().length > 0);
  if (firstLine === undefined) {
    return false;
  }
  const line = firstLine.trim();
  return line.length <= 60 && SALUTATION_START.test(line);
}
