import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1773266076912 implements MigrationInterface {
  name = 'InitialSchema1773266076912';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "user_notification_settings" ALTER COLUMN "quiet_hours_start" SET DEFAULT '22:00'`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_notification_settings" ALTER COLUMN "quiet_hours_end" SET DEFAULT '08:00'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "user_notification_settings" ALTER COLUMN "quiet_hours_end" SET DEFAULT '08:00:00'`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_notification_settings" ALTER COLUMN "quiet_hours_start" SET DEFAULT '22:00:00'`,
    );
  }
}
