import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1795822113772 implements MigrationInterface {
    name = 'InitialSchema1795822113772'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "name" character varying(100) NOT NULL, "email" character varying(254) NOT NULL, "phone" character varying(30) NOT NULL DEFAULT '', "password_hash" character varying(100) NOT NULL, "role" character varying(10) NOT NULL DEFAULT 'USER', "active" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_users_email" UNIQUE ("email"), CONSTRAINT "CK_users_role" CHECK ("role" IN ('ADMIN','USER')), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "audit_events" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "actor_id" uuid NOT NULL, "entity_type" character varying(20) NOT NULL, "entity_id" uuid NOT NULL, "action" character varying(40) NOT NULL, "details" jsonb NOT NULL DEFAULT '{}', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_910f64d901a5c3e9878f0d4a407" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_audit_events_entity" ON "audit_events"  ("entity_type", "entity_id", "created_at") `);
        await queryRunner.query(`CREATE TABLE "weekly_hours" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "gym_id" uuid NOT NULL, "weekday" smallint NOT NULL, "opens" integer NOT NULL, "closes" integer NOT NULL, CONSTRAINT "CK_weekly_hours_grid" CHECK ("weekday" BETWEEN 0 AND 6 AND "opens" >= 0 AND "closes" <= 1440 AND "opens" < "closes" AND "opens" % 30 = 0 AND "closes" % 30 = 0), CONSTRAINT "PK_d65703823c148f3f3ce6b78c53a" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_weekly_hours_gym_day" ON "weekly_hours"  ("gym_id", "weekday") `);
        await queryRunner.query(`CREATE TABLE "gyms" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "name" character varying(120) NOT NULL, "description" text NOT NULL DEFAULT '', "address" character varying(300) NOT NULL, "capacity" integer, "sports" text array NOT NULL DEFAULT '{}', "resources" text array NOT NULL DEFAULT '{}', "timezone" character varying(64) NOT NULL DEFAULT 'America/Sao_Paulo', "active" boolean NOT NULL DEFAULT true, "durations" integer array NOT NULL DEFAULT '{30,60,90,120}', "min_lead_minutes" integer NOT NULL DEFAULT '1440', "max_lead_days" integer NOT NULL DEFAULT '60', "cancel_lead_minutes" integer NOT NULL DEFAULT '60', CONSTRAINT "CK_gyms_policy" CHECK ("min_lead_minutes" >= 0 AND "max_lead_days" BETWEEN 1 AND 365 AND "cancel_lead_minutes" >= 0), CONSTRAINT "CK_gyms_capacity" CHECK ("capacity" IS NULL OR "capacity" > 0), CONSTRAINT "PK_fe765086496cf3c8475652cddcb" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "date_exceptions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "gym_id" uuid NOT NULL, "date" date NOT NULL, "closed" boolean NOT NULL DEFAULT true, "opens" integer, "closes" integer, "reason" character varying(300) NOT NULL DEFAULT '', CONSTRAINT "UQ_date_exceptions_gym_date" UNIQUE ("gym_id", "date"), CONSTRAINT "CK_date_exceptions_window" CHECK (("closed" AND "opens" IS NULL AND "closes" IS NULL) OR (NOT "closed" AND "opens" >= 0 AND "closes" <= 1440 AND "opens" < "closes" AND "opens" % 30 = 0 AND "closes" % 30 = 0)), CONSTRAINT "PK_5d185a80946ff1ef09169bc7dda" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "reservations" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "gym_id" uuid NOT NULL, "user_id" uuid NOT NULL, "kind" character varying(10) NOT NULL, "date" date NOT NULL, "starts" integer NOT NULL, "ends" integer NOT NULL, "starts_at" TIMESTAMP WITH TIME ZONE NOT NULL, "ends_at" TIMESTAMP WITH TIME ZONE NOT NULL, "status" character varying(10) NOT NULL DEFAULT 'CONFIRMED', "title" character varying(120) NOT NULL, "notes" text NOT NULL DEFAULT '', CONSTRAINT "CK_reservations_grid" CHECK ("starts" >= 0 AND "ends" <= 1440 AND "starts" < "ends" AND "starts" % 30 = 0 AND "ends" % 30 = 0), CONSTRAINT "CK_reservations_status" CHECK ("status" IN ('CONFIRMED','CANCELLED')), CONSTRAINT "CK_reservations_kind" CHECK ("kind" IN ('BOOKING','BLOCK')), CONSTRAINT "PK_da95cef71b617ac35dc5bcda243" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_reservations_user" ON "reservations"  ("user_id", "date") `);
        await queryRunner.query(`CREATE INDEX "IDX_reservations_gym_date" ON "reservations"  ("gym_id", "date", "status") `);
        await queryRunner.query(`CREATE TABLE "occupied_slots" ("gym_id" uuid NOT NULL, "date" date NOT NULL, "minute" integer NOT NULL, "reservation_id" uuid NOT NULL, CONSTRAINT "CK_occupied_slots_grid" CHECK ("minute" >= 0 AND "minute" < 1440 AND "minute" % 30 = 0), CONSTRAINT "PK_occupied_slots" PRIMARY KEY ("gym_id", "date", "minute"))`);
        await queryRunner.query(`CREATE INDEX "IDX_occupied_slots_reservation" ON "occupied_slots"  ("reservation_id") `);
        await queryRunner.query(`CREATE TABLE "sessions" ("token_hash" character varying(64) NOT NULL, "user_id" uuid NOT NULL, "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_abaa9e068cdd390bc5210f79884" PRIMARY KEY ("token_hash"))`);
        await queryRunner.query(`CREATE INDEX "IDX_sessions_user" ON "sessions"  ("user_id") `);
        await queryRunner.query(`ALTER TABLE "audit_events" ADD CONSTRAINT "FK_04c7c044146c6632491a370fc04" FOREIGN KEY ("actor_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "weekly_hours" ADD CONSTRAINT "FK_b2eea061658a12e750f1bd57882" FOREIGN KEY ("gym_id") REFERENCES "gyms"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "date_exceptions" ADD CONSTRAINT "FK_85bd580e971653671ee54f5224a" FOREIGN KEY ("gym_id") REFERENCES "gyms"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "reservations" ADD CONSTRAINT "FK_3337d4c8a4948cbe6eaf4633fc2" FOREIGN KEY ("gym_id") REFERENCES "gyms"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "reservations" ADD CONSTRAINT "FK_4af5055a871c46d011345a255a6" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "occupied_slots" ADD CONSTRAINT "FK_f1a2d85c6ad80ecacae632c98ab" FOREIGN KEY ("gym_id") REFERENCES "gyms"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "occupied_slots" ADD CONSTRAINT "FK_8ca44f0989978698379233e84c3" FOREIGN KEY ("reservation_id") REFERENCES "reservations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "sessions" ADD CONSTRAINT "FK_085d540d9f418cfbdc7bd55bb19" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "sessions" DROP CONSTRAINT "FK_085d540d9f418cfbdc7bd55bb19"`);
        await queryRunner.query(`ALTER TABLE "occupied_slots" DROP CONSTRAINT "FK_8ca44f0989978698379233e84c3"`);
        await queryRunner.query(`ALTER TABLE "occupied_slots" DROP CONSTRAINT "FK_f1a2d85c6ad80ecacae632c98ab"`);
        await queryRunner.query(`ALTER TABLE "reservations" DROP CONSTRAINT "FK_4af5055a871c46d011345a255a6"`);
        await queryRunner.query(`ALTER TABLE "reservations" DROP CONSTRAINT "FK_3337d4c8a4948cbe6eaf4633fc2"`);
        await queryRunner.query(`ALTER TABLE "date_exceptions" DROP CONSTRAINT "FK_85bd580e971653671ee54f5224a"`);
        await queryRunner.query(`ALTER TABLE "weekly_hours" DROP CONSTRAINT "FK_b2eea061658a12e750f1bd57882"`);
        await queryRunner.query(`ALTER TABLE "audit_events" DROP CONSTRAINT "FK_04c7c044146c6632491a370fc04"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_sessions_user"`);
        await queryRunner.query(`DROP TABLE "sessions"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_occupied_slots_reservation"`);
        await queryRunner.query(`DROP TABLE "occupied_slots"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_reservations_gym_date"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_reservations_user"`);
        await queryRunner.query(`DROP TABLE "reservations"`);
        await queryRunner.query(`DROP TABLE "date_exceptions"`);
        await queryRunner.query(`DROP TABLE "gyms"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_weekly_hours_gym_day"`);
        await queryRunner.query(`DROP TABLE "weekly_hours"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_audit_events_entity"`);
        await queryRunner.query(`DROP TABLE "audit_events"`);
        await queryRunner.query(`DROP TABLE "users"`);
    }

}
