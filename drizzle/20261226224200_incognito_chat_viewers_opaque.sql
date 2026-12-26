-- Viewers were stored as readable guest ids. Only a keyed hash is needed, and
-- the browser presents its pass again. Released together with the table itself.
DROP TABLE "incognito_chat_viewers";--> statement-breakpoint
CREATE TABLE "incognito_chat_viewers" (
	"thread_id" text NOT NULL,
	"viewer_key" text NOT NULL,
	CONSTRAINT "incognito_chat_viewers_thread_id_viewer_key_pk" PRIMARY KEY("thread_id","viewer_key")
);
