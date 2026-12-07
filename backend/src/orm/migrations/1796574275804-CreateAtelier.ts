import {MigrationInterface, QueryRunner} from "typeorm";

export class CreateAtelier1796574275804 implements MigrationInterface {
    name = 'CreateAtelier1796574275804'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE "fitting" (
                "fitting_id" SERIAL NOT NULL,
                "order_id" integer NOT NULL,
                "employee_id" integer NOT NULL,
                "fitting_date" date NOT NULL,
                "fitting_time" TIME NOT NULL,
                CONSTRAINT "PK_ae9f7a22cd3c0e4832bf4302b37" PRIMARY KEY ("fitting_id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "employee" (
                "employee_id" SERIAL NOT NULL,
                "employee_name" character varying(100) NOT NULL,
                "employee_position" character varying(50) NOT NULL,
                "employee_phone" character varying(20) NOT NULL,
                "salary" numeric(10, 2) NOT NULL,
                CONSTRAINT "UQ_57e73b7c15e127f87ba33aa578b" UNIQUE ("employee_phone"),
                CONSTRAINT "CHK_d5cc87651c14654653f6061860" CHECK (
                    "employee_position" IN ('адміністратор', 'менеджер', 'майстер')
                ),
                CONSTRAINT "CHK_da5e19650492bd94e753608aae" CHECK ("salary" >= 0),
                CONSTRAINT "PK_f9d306b968b54923539b3936b03" PRIMARY KEY ("employee_id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "material" (
                "material_id" SERIAL NOT NULL,
                "material_name" character varying(100) NOT NULL,
                "material_type" character varying(50) NOT NULL,
                "material_unit" character varying(20) NOT NULL,
                "material_price" numeric(10, 2) NOT NULL,
                "stock" numeric(10, 2) NOT NULL,
                CONSTRAINT "CHK_4d15bef79cb2e10315ac9115df" CHECK ("stock" >= 0),
                CONSTRAINT "CHK_3fcb401d8be4fd4125aea28d9c" CHECK ("material_price" >= 0),
                CONSTRAINT "PK_41cf11875e539aa5bda0eeb573b" PRIMARY KEY ("material_id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "order_material" (
                "order_id" integer NOT NULL,
                "material_id" integer NOT NULL,
                "quantity" numeric(10, 2) NOT NULL,
                "unit_price" numeric(10, 2) NOT NULL,
                CONSTRAINT "CHK_53d537412d26c946c7fc8901dc" CHECK ("unit_price" >= 0),
                CONSTRAINT "CHK_899df1f37709af7d499c27954a" CHECK ("quantity" > 0),
                CONSTRAINT "PK_f4bc182090780f282c01e7d0546" PRIMARY KEY ("order_id", "material_id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "service" (
                "service_id" SERIAL NOT NULL,
                "service_name" character varying(100) NOT NULL,
                "service_description" text,
                "service_price" numeric(10, 2) NOT NULL,
                "service_type" character varying(20) NOT NULL,
                CONSTRAINT "UQ_496d50c4b823d41e91ba08fa630" UNIQUE ("service_name"),
                CONSTRAINT "CHK_240f4ad56fcc902980702fdfb7" CHECK ("service_type" IN ('пошив', 'ремонт', 'інше')),
                CONSTRAINT "CHK_656934de7a83917a6860e7f635" CHECK ("service_price" >= 0),
                CONSTRAINT "PK_48c5a0e13da2b2948fb7f3a0c4a" PRIMARY KEY ("service_id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "orders" (
                "order_id" SERIAL NOT NULL,
                "client_id" integer NOT NULL,
                "employee_id" integer NOT NULL,
                "service_id" integer NOT NULL,
                "order_date" date NOT NULL,
                "order_deadline" date NOT NULL,
                "order_status" character varying(20) NOT NULL DEFAULT 'прийнято',
                "order_comments" text,
                CONSTRAINT "CHK_dbb33cd0c490258182107119e3" CHECK (
                    "order_status" IN ('прийнято', 'в роботі', 'готово', 'видано')
                ),
                CONSTRAINT "CHK_c89930a9c733d450bb37320afd" CHECK ("order_deadline" >= "order_date"),
                CONSTRAINT "PK_cad55b3cb25b38be94d2ce831db" PRIMARY KEY ("order_id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "client" (
                "client_id" SERIAL NOT NULL,
                "client_name" character varying(100) NOT NULL,
                "client_phone" character varying(20) NOT NULL,
                "client_email" character varying(100),
                CONSTRAINT "UQ_f7b13a340dd42b4638122ea6645" UNIQUE ("client_phone"),
                CONSTRAINT "UQ_42592c5290cb56763335f1f712e" UNIQUE ("client_email"),
                CONSTRAINT "PK_7510ce0a84bde51dbff978b4b49" PRIMARY KEY ("client_id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "appointment" (
                "appointment_id" SERIAL NOT NULL,
                "client_id" integer NOT NULL,
                "appointment_date" date NOT NULL,
                "appointment_time" TIME NOT NULL,
                "appointment_status" character varying(20) NOT NULL DEFAULT 'заплановано',
                "appointment_comments" text,
                CONSTRAINT "CHK_849cabf822ed6ad65af0e4db93" CHECK (
                    "appointment_status" IN (
                        'заплановано',
                        'підтверджено',
                        'завершено',
                        'скасовано'
                    )
                ),
                CONSTRAINT "PK_ee9f73735a635356d4da9bd3e69" PRIMARY KEY ("appointment_id")
            )
        `);
        await queryRunner.query(`
            ALTER TABLE "fitting"
            ADD CONSTRAINT "FK_c46340c168193dafeda0acc2dfa" FOREIGN KEY ("order_id") REFERENCES "orders"("order_id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "fitting"
            ADD CONSTRAINT "FK_38763a9a0c774a63c24fbd55ac5" FOREIGN KEY ("employee_id") REFERENCES "employee"("employee_id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "order_material"
            ADD CONSTRAINT "FK_b05668d39fda67eb6d69a213c97" FOREIGN KEY ("order_id") REFERENCES "orders"("order_id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "order_material"
            ADD CONSTRAINT "FK_75c8c6170b348d4d4420521e8c2" FOREIGN KEY ("material_id") REFERENCES "material"("material_id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "orders"
            ADD CONSTRAINT "FK_505ba3689ef2763acd6c4fc93a4" FOREIGN KEY ("client_id") REFERENCES "client"("client_id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "orders"
            ADD CONSTRAINT "FK_f8a7411077c731327ca6e0b93b6" FOREIGN KEY ("employee_id") REFERENCES "employee"("employee_id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "orders"
            ADD CONSTRAINT "FK_8612f4a8dd8f756d53d2856a09a" FOREIGN KEY ("service_id") REFERENCES "service"("service_id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "appointment"
            ADD CONSTRAINT "FK_86361ca7754614e2602af531c74" FOREIGN KEY ("client_id") REFERENCES "client"("client_id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "appointment" DROP CONSTRAINT "FK_86361ca7754614e2602af531c74"
        `);
        await queryRunner.query(`
            ALTER TABLE "orders" DROP CONSTRAINT "FK_8612f4a8dd8f756d53d2856a09a"
        `);
        await queryRunner.query(`
            ALTER TABLE "orders" DROP CONSTRAINT "FK_f8a7411077c731327ca6e0b93b6"
        `);
        await queryRunner.query(`
            ALTER TABLE "orders" DROP CONSTRAINT "FK_505ba3689ef2763acd6c4fc93a4"
        `);
        await queryRunner.query(`
            ALTER TABLE "order_material" DROP CONSTRAINT "FK_75c8c6170b348d4d4420521e8c2"
        `);
        await queryRunner.query(`
            ALTER TABLE "order_material" DROP CONSTRAINT "FK_b05668d39fda67eb6d69a213c97"
        `);
        await queryRunner.query(`
            ALTER TABLE "fitting" DROP CONSTRAINT "FK_38763a9a0c774a63c24fbd55ac5"
        `);
        await queryRunner.query(`
            ALTER TABLE "fitting" DROP CONSTRAINT "FK_c46340c168193dafeda0acc2dfa"
        `);
        await queryRunner.query(`
            DROP TABLE "appointment"
        `);
        await queryRunner.query(`
            DROP TABLE "client"
        `);
        await queryRunner.query(`
            DROP TABLE "orders"
        `);
        await queryRunner.query(`
            DROP TABLE "service"
        `);
        await queryRunner.query(`
            DROP TABLE "order_material"
        `);
        await queryRunner.query(`
            DROP TABLE "material"
        `);
        await queryRunner.query(`
            DROP TABLE "employee"
        `);
        await queryRunner.query(`
            DROP TABLE "fitting"
        `);
    }

}
