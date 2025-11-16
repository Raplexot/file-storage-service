import { MigrationInterface, QueryRunner } from "typeorm";

export class AddOrderField1763247566295 implements MigrationInterface {
    name = 'AddOrderField1763247566295'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "files" ADD "order" integer NOT NULL DEFAULT '0'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "files" DROP COLUMN "order"`);
    }

}
