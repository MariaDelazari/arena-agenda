import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateRequestLogs1796400000000 implements MigrationInterface {
    name = 'CreateRequestLogs1796400000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "request_logs" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "request_id" uuid NOT NULL, "user_id" uuid, "user_email" character varying(255), "user_name" character varying(255), "method" character varying(10) NOT NULL, "route" character varying(500) NOT NULL, "module" character varying(100) NOT NULL, "action" character varying(100) NOT NULL, "status_code" smallint NOT NULL, "success" boolean NOT NULL, "duration_ms" integer NOT NULL, "ip" character varying(64), "user_agent" character varying(500), "details" jsonb, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_request_logs_request_id" UNIQUE ("request_id"), CONSTRAINT "CK_request_logs_status_code" CHECK ("status_code" BETWEEN 100 AND 599), CONSTRAINT "CK_request_logs_duration" CHECK ("duration_ms" >= 0), CONSTRAINT "PK_request_logs" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_request_logs_created_at" ON "request_logs" ("created_at")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "request_logs"`);
    }
}
