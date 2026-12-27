-- The saved slot a chat uses, beside its skill and model. Empty for existing
-- chats: the reader picks the one slot that fits, or none.
ALTER TABLE "chat_threads" ADD COLUMN IF NOT EXISTS "default_favorite_id" text;
