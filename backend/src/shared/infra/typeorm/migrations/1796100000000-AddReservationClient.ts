import { MigrationInterface, QueryRunner } from "typeorm";

export class AddReservationClient1796100000000 implements MigrationInterface {
    name = 'AddReservationClient1796100000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "reservations" ADD "client_id" uuid`);
        await queryRunner.query(`ALTER TABLE "reservations" ADD CONSTRAINT "FK_reservations_client" FOREIGN KEY ("client_id") REFERENCES "clients"("id") ON DELETE RESTRICT`);
        await queryRunner.query(`CREATE INDEX "IDX_reservations_client" ON "reservations" ("client_id", "date")`);
        await queryRunner.query(`UPDATE "reservations" r SET "client_id" = c."id" FROM "users" u JOIN "clients" c ON c."person_id" = u."person_id" WHERE u."id" = r."user_id" AND r."kind" = 'BOOKING'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "IDX_reservations_client"`);
        await queryRunner.query(`ALTER TABLE "reservations" DROP CONSTRAINT "FK_reservations_client"`);
        await queryRunner.query(`ALTER TABLE "reservations" DROP COLUMN "client_id"`);
    }
}
