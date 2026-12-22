-- CreateTable: users
CREATE TABLE "users" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" VARCHAR(100) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable: glucose_readings
CREATE TABLE "glucose_readings" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "date" DATE NOT NULL,
    "time_slot" VARCHAR(30) NOT NULL,
    "glucose_value" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "glucose_readings_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "glucose_readings_glucose_value_check"
        CHECK ("glucose_value" >= 40 AND "glucose_value" <= 600),
    CONSTRAINT "glucose_readings_time_slot_check"
        CHECK ("time_slot" IN (
            'Morning (Fasting)',
            'After Breakfast',
            'After Lunch',
            'After Dinner'
        ))
);

-- CreateIndex: unique email on users
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex: unique reading per user, date, and time slot
CREATE UNIQUE INDEX "glucose_readings_user_id_date_time_slot_key"
    ON "glucose_readings"("user_id", "date", "time_slot");

-- CreateIndex: query optimization for user reading history & reports
CREATE INDEX "glucose_readings_user_id_date_idx"
    ON "glucose_readings"("user_id", "date" DESC);

-- CreateIndex: date index for range scans
CREATE INDEX "glucose_readings_date_idx"
    ON "glucose_readings"("date");

-- AddForeignKey: cascade delete readings when a user is deleted
ALTER TABLE "glucose_readings"
    ADD CONSTRAINT "glucose_readings_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
