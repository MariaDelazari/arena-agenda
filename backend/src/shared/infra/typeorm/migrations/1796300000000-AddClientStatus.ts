import { MigrationInterface, QueryRunner } from "typeorm";

export class AddClientStatus1796300000000 implements MigrationInterface {
    name = 'AddClientStatus1796300000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "clients" ADD "status" character varying(10) NOT NULL DEFAULT 'APPROVED'`);
        await queryRunner.query(`ALTER TABLE "clients" ADD CONSTRAINT "CK_clients_status" CHECK ("status" IN ('PENDING','APPROVED','REJECTED'))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "clients" DROP CONSTRAINT "CK_clients_status"`);
        await queryRunner.query(`ALTER TABLE "clients" DROP COLUMN "status"`);
    }
}
