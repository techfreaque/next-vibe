-- Clear the retired preview decisions. Older app instances still read these
-- nullable columns during rolling upgrades, so leave the columns in place.
UPDATE "leads" SET "uncensored_underage_at" = NULL WHERE "uncensored_underage_at" IS NOT NULL;--> statement-breakpoint
UPDATE "users" SET "uncensored_underage_at" = NULL WHERE "uncensored_underage_at" IS NOT NULL;
