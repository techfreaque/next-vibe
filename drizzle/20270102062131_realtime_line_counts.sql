CREATE TABLE "realtime_connection_hourly" (
	"hour" timestamp with time zone NOT NULL,
	"node" text NOT NULL,
	"counts" jsonb NOT NULL,
	CONSTRAINT "realtime_connection_hourly_hour_node_pk" PRIMARY KEY("hour","node")
);
