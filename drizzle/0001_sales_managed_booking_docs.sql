ALTER TABLE "bookings" ALTER COLUMN "full_name" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "bookings" ALTER COLUMN "phone" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "bookings" ALTER COLUMN "address" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "ktp_document_key" text;--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "kk_document_key" text;
