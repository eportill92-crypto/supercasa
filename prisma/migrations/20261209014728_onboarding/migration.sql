-- Onboarding: dos columnas nuevas en User.
-- onboardingCompletedAt se backfillea a "ahora" para TODAS las cuentas que ya existían, para
-- que el onboarding nunca les aparezca de sorpresa a usuarios ya establecidos — solo las
-- cuentas creadas después de esta migración nacen con NULL y ven /bienvenida.

-- AlterTable
ALTER TABLE "User" ADD COLUMN "onboardingCompletedAt" TIMESTAMP(3);
ALTER TABLE "User" ADD COLUMN "householdSize" INTEGER;

UPDATE "User" SET "onboardingCompletedAt" = now() WHERE "onboardingCompletedAt" IS NULL;
