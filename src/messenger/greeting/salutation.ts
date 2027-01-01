/**
 * Texts a person writes (a support reply, a newsletter) often open with a
 * salutation of their own. A named one stands as written. A bare one gives way
 * to ours, which has the reader's name.
 */

const WORDS =
  "hallo|hi|hey|hello|dear|guten\\s+(?:tag|morgen|abend)|moin|servus|hej|hola|buenas|bonjour|salut|ciao|buongiorno|buonasera|cze[sś][cć]|dzie[nń]\\s+dobry|ahoj|dobr[yý]\\s+de[nň]|ol[aá]|oi|halo|selamat|namaste|नमस्ते|नमस्कार";
const OPENS = new RegExp(`^\\s*(?:${WORDS})(?![\\p{L}])`, "iu");
const BARE = new RegExp(
  `^\\s*(?:${WORDS})(?:\\s+(?:there|all|everyone|zusammen|again|nochmal))?\\s*[,!:.]?\\s*$`,
  "iu",
);

function firstLine(body: string): string {
  return body.split("\n").find((line) => line.trim().length > 0) ?? "";
}

/** True when the first non-empty line of the body is a short salutation line. */
export function bodyOpensWithGreeting(body: string): boolean {
  const line = firstLine(body).trim();
  return line.length <= 60 && OPENS.test(line);
}

/** The body without a first line that greets nobody by name. */
export function withoutBareSalutation(body: string): string {
  const line = firstLine(body);
  return line && BARE.test(line)
    ? body.slice(body.indexOf(line) + line.length).replace(/^\s+/, "")
    : body;
}
