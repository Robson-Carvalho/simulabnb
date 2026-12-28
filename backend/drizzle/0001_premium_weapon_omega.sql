ALTER TABLE "study_schedules" ADD COLUMN "scheduled_time" varchar(20) DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "study_schedules" ADD COLUMN "notes" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "target_role" varchar(120) DEFAULT 'Analista Bancário — BNB FGV 2027' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "exam_date" varchar(20);--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "daily_hours_goal" real DEFAULT 3 NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "weekly_questions_goal" integer DEFAULT 150 NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "target_accuracy" integer DEFAULT 80 NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "bio" text DEFAULT '' NOT NULL;