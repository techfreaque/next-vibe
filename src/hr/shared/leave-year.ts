/**
 * The year leave counts in when nobody chose one: the same on the server and
 * in every screen, so that two pages never show two numbers for one person.
 */
export function currentLeaveYear(): number {
  return new Date().getUTCFullYear();
}
