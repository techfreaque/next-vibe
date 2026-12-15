CREATE TABLE "remote_peer_sockets" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"peer_user_id" text,
	"connector_instance_id" text,
	"connected_at" timestamp NOT NULL,
	"last_seen_at" timestamp NOT NULL
);
--> statement-breakpoint
ALTER TABLE "remote_peer_sockets" ADD CONSTRAINT "remote_peer_sockets_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "remote_peer_sockets_user_idx" ON "remote_peer_sockets" USING btree ("user_id");