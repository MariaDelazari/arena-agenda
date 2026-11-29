import { MigrationInterface, QueryRunner } from "typeorm";

const ADMIN_PERMISSIONS = [
    "dashboard.visualizar",
    "agendamentos.gerenciar",
    "agendamentos.fora_do_horario",
    "ginasios.criar",
    "ginasios.editar",
    "ginasios.excluir",
    "funcionamento.configurar",
    "funcionarios.visualizar",
    "funcionarios.criar",
    "funcionarios.editar",
    "clientes.visualizar",
    "clientes.criar",
    "clientes.editar",
    "patrocinadores.visualizar",
    "patrocinadores.criar",
    "patrocinadores.editar",
    "patrocinadores.excluir",
    "grupos_permissao.visualizar",
    "grupos_permissao.gerenciar",
];

export class CreatePeopleAndPermissionGroups1796000000000 implements MigrationInterface {
    name = 'CreatePeopleAndPermissionGroups1796000000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "permission_groups" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "name" character varying(100) NOT NULL, "description" character varying(255) NOT NULL DEFAULT '', "active" boolean NOT NULL DEFAULT true, "permissions" jsonb NOT NULL DEFAULT '[]', CONSTRAINT "UQ_permission_groups_name" UNIQUE ("name"), CONSTRAINT "PK_permission_groups" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "people" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "kind" character varying(10) NOT NULL DEFAULT 'FISICA', "name" character varying(150) NOT NULL, "trade_name" character varying(150) NOT NULL DEFAULT '', "document" character varying(14), "email" character varying(254) NOT NULL DEFAULT '', "phone" character varying(30) NOT NULL DEFAULT '', "notes" text NOT NULL DEFAULT '', CONSTRAINT "UQ_people_document" UNIQUE ("document"), CONSTRAINT "CK_people_kind" CHECK ("kind" IN ('FISICA','JURIDICA')), CONSTRAINT "PK_people" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "employees" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "person_id" uuid NOT NULL, "permission_group_id" uuid NOT NULL, "hired_on" date, "active" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_employees_person" UNIQUE ("person_id"), CONSTRAINT "PK_employees" PRIMARY KEY ("id"), CONSTRAINT "FK_employees_person" FOREIGN KEY ("person_id") REFERENCES "people"("id") ON DELETE CASCADE, CONSTRAINT "FK_employees_permission_group" FOREIGN KEY ("permission_group_id") REFERENCES "permission_groups"("id") ON DELETE RESTRICT)`);
        await queryRunner.query(`CREATE TABLE "clients" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "person_id" uuid NOT NULL, "team" character varying(120) NOT NULL DEFAULT '', "active" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_clients_person" UNIQUE ("person_id"), CONSTRAINT "PK_clients" PRIMARY KEY ("id"), CONSTRAINT "FK_clients_person" FOREIGN KEY ("person_id") REFERENCES "people"("id") ON DELETE CASCADE)`);
        await queryRunner.query(`CREATE TABLE "sponsors" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "person_id" uuid NOT NULL, "contribution" text NOT NULL DEFAULT '', "active" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_sponsors_person" UNIQUE ("person_id"), CONSTRAINT "PK_sponsors" PRIMARY KEY ("id"), CONSTRAINT "FK_sponsors_person" FOREIGN KEY ("person_id") REFERENCES "people"("id") ON DELETE CASCADE)`);

        await queryRunner.query(`INSERT INTO "permission_groups" ("name", "description", "permissions") VALUES ('Administrador', 'Acesso completo ao sistema.', $1::jsonb)`, [JSON.stringify(ADMIN_PERMISSIONS)]);
        await queryRunner.query(`INSERT INTO "people" ("id", "created_at", "name", "email", "phone") SELECT "id", "created_at", "name", "email", "phone" FROM "users"`);
        await queryRunner.query(`INSERT INTO "employees" ("person_id", "permission_group_id") SELECT "id", (SELECT "id" FROM "permission_groups" WHERE "name" = 'Administrador') FROM "users" WHERE "role" = 'ADMIN'`);
        await queryRunner.query(`INSERT INTO "clients" ("person_id") SELECT "id" FROM "users" WHERE "role" = 'USER'`);

        await queryRunner.query(`ALTER TABLE "users" ADD "person_id" uuid`);
        await queryRunner.query(`UPDATE "users" SET "person_id" = "id"`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "person_id" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "UQ_users_person" UNIQUE ("person_id")`);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "FK_users_person" FOREIGN KEY ("person_id") REFERENCES "people"("id") ON DELETE RESTRICT`);
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "CK_users_role"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "role"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "name"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "phone"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "name" character varying(100) NOT NULL DEFAULT ''`);
        await queryRunner.query(`ALTER TABLE "users" ADD "phone" character varying(30) NOT NULL DEFAULT ''`);
        await queryRunner.query(`ALTER TABLE "users" ADD "role" character varying(10) NOT NULL DEFAULT 'USER'`);
        await queryRunner.query(`UPDATE "users" u SET "name" = left(p."name", 100), "phone" = p."phone" FROM "people" p WHERE p."id" = u."person_id"`);
        await queryRunner.query(`UPDATE "users" u SET "role" = 'ADMIN' FROM "employees" e WHERE e."person_id" = u."person_id" AND e."active"`);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "CK_users_role" CHECK ("role" IN ('ADMIN','USER'))`);
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "FK_users_person"`);
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "UQ_users_person"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "person_id"`);
        await queryRunner.query(`DROP TABLE "sponsors"`);
        await queryRunner.query(`DROP TABLE "clients"`);
        await queryRunner.query(`DROP TABLE "employees"`);
        await queryRunner.query(`DROP TABLE "people"`);
        await queryRunner.query(`DROP TABLE "permission_groups"`);
    }
}
