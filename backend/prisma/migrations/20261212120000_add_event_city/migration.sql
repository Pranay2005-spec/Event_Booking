-- AlterTable
ALTER TABLE "Event" ADD COLUMN "city" VARCHAR(80) NOT NULL DEFAULT 'Mumbai';

-- CreateIndex
CREATE INDEX "Event_city_idx" ON "Event"("city");
