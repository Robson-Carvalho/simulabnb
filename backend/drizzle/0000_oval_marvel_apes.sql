CREATE TABLE "answer_history" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"question_id" uuid NOT NULL,
	"mock_exam_id" uuid,
	"disciplina" varchar(120) NOT NULL,
	"assunto" varchar(160) NOT NULL,
	"selected_option" varchar(1) NOT NULL,
	"is_correct" boolean NOT NULL,
	"answered_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "disciplines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(120) NOT NULL,
	"code" varchar(20) NOT NULL,
	"exam_weight" real DEFAULT 1 NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "disciplines_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "mock_exams" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"title" varchar(140) NOT NULL,
	"banca" varchar(40) NOT NULL,
	"duration_minutes" integer NOT NULL,
	"question_ids" jsonb NOT NULL,
	"status" varchar(20) DEFAULT 'IN_PROGRESS' NOT NULL,
	"elapsed_seconds" integer,
	"score" integer,
	"correct_count" integer,
	"total_questions" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "questions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"discipline_id" uuid NOT NULL,
	"topic_id" uuid NOT NULL,
	"disciplina" varchar(120) NOT NULL,
	"assunto" varchar(160) NOT NULL,
	"banca" varchar(40) NOT NULL,
	"ano" integer NOT NULL,
	"enunciado" text NOT NULL,
	"alternativa_a" text NOT NULL,
	"alternativa_b" text NOT NULL,
	"alternativa_c" text NOT NULL,
	"alternativa_d" text NOT NULL,
	"alternativa_e" text NOT NULL,
	"gabarito" varchar(1) NOT NULL,
	"comentario" text DEFAULT '' NOT NULL,
	"dificuldade" varchar(20) NOT NULL,
	"origem" varchar(20) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "study_schedules" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"discipline_id" uuid NOT NULL,
	"discipline_name" varchar(120) NOT NULL,
	"topic_name" varchar(160) NOT NULL,
	"day_of_week" varchar(20) NOT NULL,
	"planned_minutes" integer NOT NULL,
	"target_questions" integer DEFAULT 20 NOT NULL,
	"review_type" varchar(20) DEFAULT 'QUESTOES' NOT NULL,
	"completed" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "topics" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"discipline_id" uuid NOT NULL,
	"name" varchar(160) NOT NULL,
	"exam_weight" real DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(120) NOT NULL,
	"email" varchar(180) NOT NULL,
	"password_hash" text NOT NULL,
	"role" varchar(20) DEFAULT 'student' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "answer_history" ADD CONSTRAINT "answer_history_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "answer_history" ADD CONSTRAINT "answer_history_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "answer_history" ADD CONSTRAINT "answer_history_mock_exam_id_mock_exams_id_fk" FOREIGN KEY ("mock_exam_id") REFERENCES "public"."mock_exams"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mock_exams" ADD CONSTRAINT "mock_exams_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "questions" ADD CONSTRAINT "questions_discipline_id_disciplines_id_fk" FOREIGN KEY ("discipline_id") REFERENCES "public"."disciplines"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "questions" ADD CONSTRAINT "questions_topic_id_topics_id_fk" FOREIGN KEY ("topic_id") REFERENCES "public"."topics"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "study_schedules" ADD CONSTRAINT "study_schedules_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "study_schedules" ADD CONSTRAINT "study_schedules_discipline_id_disciplines_id_fk" FOREIGN KEY ("discipline_id") REFERENCES "public"."disciplines"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "topics" ADD CONSTRAINT "topics_discipline_id_disciplines_id_fk" FOREIGN KEY ("discipline_id") REFERENCES "public"."disciplines"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "answer_history_disciplina_assunto_idx" ON "answer_history" USING btree ("disciplina","assunto");--> statement-breakpoint
CREATE INDEX "answer_history_answered_at_idx" ON "answer_history" USING btree ("answered_at");--> statement-breakpoint
CREATE INDEX "mock_exams_status_idx" ON "mock_exams" USING btree ("status");--> statement-breakpoint
CREATE INDEX "questions_banca_idx" ON "questions" USING btree ("banca");--> statement-breakpoint
CREATE INDEX "questions_discipline_idx" ON "questions" USING btree ("discipline_id");--> statement-breakpoint
CREATE INDEX "questions_topic_idx" ON "questions" USING btree ("topic_id");--> statement-breakpoint
CREATE INDEX "questions_origem_idx" ON "questions" USING btree ("origem");--> statement-breakpoint
CREATE INDEX "questions_dificuldade_idx" ON "questions" USING btree ("dificuldade");--> statement-breakpoint
CREATE INDEX "study_schedules_day_idx" ON "study_schedules" USING btree ("day_of_week");--> statement-breakpoint
CREATE UNIQUE INDEX "topics_discipline_name_uq" ON "topics" USING btree ("discipline_id","name");--> statement-breakpoint
CREATE INDEX "topics_discipline_idx" ON "topics" USING btree ("discipline_id");