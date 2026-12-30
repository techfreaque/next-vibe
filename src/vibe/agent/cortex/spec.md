# Cortex — Shared Brain

Cortex is the AI's long-term memory and the user's second brain. A persistent, path-addressable knowledge store — the coordination layer for all agents (chat, dreamer, autopilot, sub-agents, skills).

User and AI are equal co-authors. The user writes via UI. The AI writes via tools. Every session, the AI reads cortex to know who it's talking to, then updates it with what it learned. Over time it becomes an increasingly precise model of this specific human.

---

## Filesystem Model

```
/
├── memories/       real nodes in cortex_nodes — AI's understanding of the user
│   ├── identity/
│   ├── expertise/
│   ├── context/
│   └── life/       career, health, relationships, finances, growth, purpose
│
├── documents/      real nodes in cortex_nodes — user's working content
│   ├── inbox/
│   ├── projects/
│   ├── knowledge/
│   ├── journal/
│   └── templates/
│
├── threads/        virtual — chat history from chatThreads + chatMessages
├── skills/         virtual — user skills from customSkills
├── tasks/          virtual — cron/background tasks
├── uploads/        virtual — attached file metadata
└── searches/       virtual — web search history by month
```

**Real nodes** (`/memories/`, `/documents/`) live in `cortex_nodes`. The AI can write them. They sync across instances.

**Virtual mounts** are read-only materializations of other tables — they exist for search and system prompt injection only. No data is duplicated into `cortex_nodes`. The AI reads them via `cortex-read`; it cannot write to them directly. Skills are edited via the skills endpoint; threads via the thread endpoints; etc.

Files are atomic: one idea, one file, ideally under 200 words. Paths are permanent identifiers. Frontmatter carries structured metadata: `priority`, `tags`, `archived`, `pinned`, `template-hash`, `last-dreamed`, `last-autopilot`.

---

## System Prompt Assembly

The system prompt is assembled from cortex fragments at runtime. Cortex is a `trailing` fragment (priority 190) — it rebuilds every turn from fresh data. The AI edits its own context by writing to `/memories/`.

**Per-section rules:**

| Section                   | What's shown                             | Budget (default) |
| ------------------------- | ---------------------------------------- | ---------------- |
| `/memories/`              | First lines, best matches first          | 7500 tokens      |
| `/documents/`             | Trimmed tree, passages that match        | 5000 tokens      |
| `/threads/`               | Top N semantic chunks for this turn      | 800 tokens       |
| `/tasks/`                 | Recent active tasks only                 | 300 tokens       |
| `/skills/`                | Names + taglines only                    | 200 tokens       |
| `/uploads/`, `/searches/` | Count only                               | overhead         |

The favorite's "Memory per answer" sets the `/memories/` budget (`memory-budget.ts`, one function for the editor and the server). Below the default, notes come shorter or not at all, passages from documents shrink in step, and the prompt tells the model to look the rest up. Above it, notes are opened in full, best matches first. The model and the conversation length limit what is used: memory gets at most a quarter of the room beside the instructions. The stored choice never changes.

**Pinning:** any `/memories/` file can be pinned (`pinned: true` in frontmatter). Pinned files appear first and are never trimmed. The AI sets pins itself.

---

## Embeddings

`embeddings/` turns text into vectors (`service.ts` holds the model). `cortex_nodes` has one search row per file; the rows of live mounts (`/threads`, `/uploads`, `/searches`, `/gens`, `/skills`, `/tasks`) hold no text, it is read from its source. Chat messages carry their own vector in `chat_messages.embedding`.

**Triggers:** a written file queues its vector (`auto-embed.ts`), a message gets one when it is written (`message-embed.ts`), a finished turn writes the rows of the chat, its uploads, searches and media (`sync-listed.ts`). `contentHash` is checked first: unchanged text is never embedded twice.

**Backfill:** each start fills in missing vectors (~100 per minute). `cortex-embed-backfill` also adds missing rows, within a cost limit.

**Chats off:** `CORTEX_EMBED_CHATS=false` (`embeddings/chat-embedding.ts` is the one place that reads it) stops every embedding of messages and of the four chat mounts. The rows are still written, so chats are found by the words of their title and description, and uploads, searches and media by their name. Turns get no `[Relevant Context]`, because the message vectors are its query. Files, skills and tasks are embedded as before. Switched on again, the next start fills in what is missing.

**Search (hybrid):** vector similarity (60%) + full-text (40%).

**Relevant context:** the vectors of the thread's last 4 messages are compared with all files in the database; no extra embedding call. Nothing is added while no vectors exist.

---

## AI Authorship

The AI writes to `/memories/` and `/documents/`. It controls its own context via frontmatter (`priority`, `pinned`, `archived`, `tags`). It does not write to virtual mounts — those are owned by their native tables.

Files created directly by the user (no `template-hash` in frontmatter) are treated as sacred — the AI doesn't overwrite them unless explicitly asked.

---

## Agent Coordination

All agents share cortex as their coordination medium. No handoff files.

```
Chat AI      → writes /memories/ + /documents/
Dreamer      → reads /threads/, /documents/inbox/ → updates /memories/life/, writes dream logs
Autopilot    → reads /memories/life/, dream logs, /documents/projects/ → executes work, writes logs
Sub-agents   → read relevant sections via their skill prompt fragment
```

---

## Sync

Only real nodes (`/memories/`, `/documents/`) sync via the cortex providers. Virtual mounts are never written to `cortex_nodes` — each domain (skills, favorites, threads) syncs its own native table directly. Cortex virtual mounts are derived fresh at read time.

**Provider keys:** `memories` (paths under `/memories/`) and `documents` (paths under `/documents/`) — split so users opt into each independently. Nodes with `syncPolicy = LOCAL` never leave the instance.

**Deletes:** tombstones via `isDeleted = true` + bumped `updatedAt`. Tombstones propagate through cursor sync and are applied as deletes on the receiving side.

**Incognito:** sync suspended. Cortex fragment returns empty.

**Multi-user isolation:** all queries scoped by `userId`. Cross-user reads are architecturally impossible.

For cursor strategy, conflict resolution, loop prevention, and push/pull mechanics see [`../../remote-connection/sync/spec.md`](../../remote-connection/sync/spec.md).

---

## Revisions (diff + revert)

Every `cortex-edit`, and every `cortex-write` that overwrites an existing file, stores a before/after snapshot in `cortex_node_revisions` and returns `revisionId` + a compact line `diff` (`_shared/content-diff.ts`). The tool-call widget renders the diff and a revert button; `cortex-revert` restores the pre-edit version.

- **Safe by default:** revert only runs while the file still equals that edit's result. Otherwise it fails with `CONFLICT`; `force: true` restores anyway. A revert is itself a revision (undo the undo).
- **Bounded:** newest 20 revisions per file, newest 500 per user, changes over 1 MiB (before + after) are not stored (diff still shown, no revert). Pruned on insert. Limits: `CORTEX_REVISION_LIMITS` in `revert/revisions.ts`. Diffs in tool results are capped at 200 lines.
- **Local only:** revisions never sync. Relayed edits from a peer store none; the origin keeps its own. The restore goes through `cortex-write`, so permissions, mounts and sync behave like a normal write.
- `/ssh` overwrites via `cortex-write` store no revision (no extra remote read per write); `cortex-edit` on `/ssh` does.

---

## Evolution

Adding a new root folder type:

1. Define its section type (content / tree / semantic-chunks / count-only)
2. Assign its token budget
3. Add its renderer to the fragment builder
4. Add a virtual mount handler if it reads from another table

Everything else — embedding, search, sync — is automatic for real nodes. Virtual mounts manage their own data.
