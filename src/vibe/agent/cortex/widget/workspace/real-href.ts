const THREAD =
  /^\/threads\/(.+\/)[^/]*?([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})\.md$/;
const SKILL = /^\/skills\/([^/]+)\.md$/;

/**
 * Where the thing itself is that a live file only describes, without the
 * locale: the chat of a chat file, the page of a skill.
 */
export function realHref(path: string): string | null {
  const [, folders, thread] = THREAD.exec(path) ?? [];
  if (folders && thread) {
    return `/threads/${folders}${thread}`;
  }
  const [, skill] = SKILL.exec(path) ?? [];
  return skill ? `/skill/${skill}` : null;
}
