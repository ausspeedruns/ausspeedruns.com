import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_products_variant_picker" AS ENUM('segmented', 'select');
  ALTER TABLE "runs" ALTER COLUMN "type" SET DATA TYPE text;
  ALTER TABLE "runs" ALTER COLUMN "type" SET DEFAULT 'run'::text;
  DROP TYPE "public"."enum_runs_type";
  CREATE TYPE "public"."enum_runs_type" AS ENUM('run', 'medley', 'segment', 'setupBuffer', 'speech', 'news', 'other');
  ALTER TABLE "runs" ALTER COLUMN "type" SET DEFAULT 'run'::"public"."enum_runs_type";
  ALTER TABLE "runs" ALTER COLUMN "type" SET DATA TYPE "public"."enum_runs_type" USING "type"::"public"."enum_runs_type";
  DROP INDEX "events_legacy_keystone_id_idx";
  DROP INDEX "_events_v_version_version_legacy_keystone_id_idx";
  ALTER TABLE "pages_blocks_product_block" ADD COLUMN "show_unavailable" boolean DEFAULT true;
  ALTER TABLE "_pages_v_blocks_product_block" ADD COLUMN "show_unavailable" boolean DEFAULT true;
  ALTER TABLE "products" ADD COLUMN "variant_picker" "enum_products_variant_picker" DEFAULT 'segmented';
  ALTER TABLE "runs" ADD COLUMN "layout" varchar;
  ALTER TABLE "events" DROP COLUMN "event_page";
  ALTER TABLE "events" DROP COLUMN "post_event_post_event_page";
  ALTER TABLE "events" DROP COLUMN "legacy_keystone_id";
  ALTER TABLE "_events_v" DROP COLUMN "version_event_page";
  ALTER TABLE "_events_v" DROP COLUMN "version_post_event_post_event_page";
  ALTER TABLE "_events_v" DROP COLUMN "version_legacy_keystone_id";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "runs" ALTER COLUMN "type" SET DATA TYPE text;
  ALTER TABLE "runs" ALTER COLUMN "type" SET DEFAULT 'run'::text;
  DROP TYPE "public"."enum_runs_type";
  CREATE TYPE "public"."enum_runs_type" AS ENUM('run', 'medley', 'segment', 'setupBuffer', 'sleep', 'other');
  ALTER TABLE "runs" ALTER COLUMN "type" SET DEFAULT 'run'::"public"."enum_runs_type";
  ALTER TABLE "runs" ALTER COLUMN "type" SET DATA TYPE "public"."enum_runs_type" USING "type"::"public"."enum_runs_type";
  ALTER TABLE "events" ADD COLUMN "event_page" jsonb;
  ALTER TABLE "events" ADD COLUMN "post_event_post_event_page" jsonb;
  ALTER TABLE "events" ADD COLUMN "legacy_keystone_id" varchar;
  ALTER TABLE "_events_v" ADD COLUMN "version_event_page" jsonb;
  ALTER TABLE "_events_v" ADD COLUMN "version_post_event_post_event_page" jsonb;
  ALTER TABLE "_events_v" ADD COLUMN "version_legacy_keystone_id" varchar;
  CREATE UNIQUE INDEX "events_legacy_keystone_id_idx" ON "events" USING btree ("legacy_keystone_id");
  CREATE INDEX "_events_v_version_version_legacy_keystone_id_idx" ON "_events_v" USING btree ("version_legacy_keystone_id");
  ALTER TABLE "pages_blocks_product_block" DROP COLUMN "show_unavailable";
  ALTER TABLE "_pages_v_blocks_product_block" DROP COLUMN "show_unavailable";
  ALTER TABLE "products" DROP COLUMN "variant_picker";
  ALTER TABLE "runs" DROP COLUMN "layout";
  DROP TYPE "public"."enum_products_variant_picker";`)
}
