-- AlterTable: tags de receta (opcional, para match con tags de personalidad del perfil)
ALTER TABLE "Recipe" ADD COLUMN     "tags" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable: perfil del usuario (bio, tags, color de avatar)
ALTER TABLE "User" ADD COLUMN     "bio" TEXT,
ADD COLUMN     "customTags" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "personalityTags" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "profileColor" TEXT NOT NULL DEFAULT 'brand',
ADD COLUMN     "profileSlug" TEXT;

-- Backfill: profileSlug es único y requerido, pero la tabla User ya tiene filas — a cada
-- cuenta existente se le genera un slug único (sin depender de pgcrypto/gen_random_uuid, que
-- puede no estar habilitado) antes de volver la columna NOT NULL + UNIQUE.
UPDATE "User" SET "profileSlug" = md5(random()::text || clock_timestamp()::text || "id") WHERE "profileSlug" IS NULL;

ALTER TABLE "User" ALTER COLUMN "profileSlug" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "User_profileSlug_key" ON "User"("profileSlug");

-- Backfill: etiqueta el recetario base (source = 'seed') con el mismo catálogo de
-- lib/personality-tags.ts, para que el match de recomendaciones tenga señal real desde el
-- día uno (si no, ninguna receta tendría tags con qué hacer match).
UPDATE "Recipe" SET "tags" = ARRAY['rapido','tradicional'] WHERE source = 'seed' AND "userId" IS NULL AND name = 'Huevos a la mexicana';
UPDATE "Recipe" SET "tags" = ARRAY['tradicional','picante'] WHERE source = 'seed' AND "userId" IS NULL AND name = 'Chilaquiles verdes';
UPDATE "Recipe" SET "tags" = ARRAY['dulce','rapido'] WHERE source = 'seed' AND "userId" IS NULL AND name = 'Hot cakes';
UPDATE "Recipe" SET "tags" = ARRAY['saludable','rapido'] WHERE source = 'seed' AND "userId" IS NULL AND name = 'Licuado de plátano y avena';
UPDATE "Recipe" SET "tags" = ARRAY['rapido','vegetariano'] WHERE source = 'seed' AND "userId" IS NULL AND name = 'Quesadillas de queso';
UPDATE "Recipe" SET "tags" = ARRAY['tradicional','reconfortante'] WHERE source = 'seed' AND "userId" IS NULL AND name = 'Arroz con pollo';
UPDATE "Recipe" SET "tags" = ARRAY['rapido','reconfortante'] WHERE source = 'seed' AND "userId" IS NULL AND name = 'Sopa de fideo';
UPDATE "Recipe" SET "tags" = ARRAY['tradicional','economico','vegetariano'] WHERE source = 'seed' AND "userId" IS NULL AND name = 'Frijoles de la olla';
UPDATE "Recipe" SET "tags" = ARRAY['tradicional','para_compartir'] WHERE source = 'seed' AND "userId" IS NULL AND name = 'Tacos de picadillo';
UPDATE "Recipe" SET "tags" = ARRAY['tradicional','reconfortante'] WHERE source = 'seed' AND "userId" IS NULL AND name = 'Pollo guisado';
UPDATE "Recipe" SET "tags" = ARRAY['tradicional','picante'] WHERE source = 'seed' AND "userId" IS NULL AND name = 'Enchiladas rojas';
UPDATE "Recipe" SET "tags" = ARRAY['picante','para_compartir'] WHERE source = 'seed' AND "userId" IS NULL AND name = 'Espagueti a la mexicana';
UPDATE "Recipe" SET "tags" = ARRAY['saludable','rapido'] WHERE source = 'seed' AND "userId" IS NULL AND name = 'Ensalada de atún';
UPDATE "Recipe" SET "tags" = ARRAY['rapido','economico'] WHERE source = 'seed' AND "userId" IS NULL AND name = 'Molletes';
UPDATE "Recipe" SET "tags" = ARRAY['rapido','economico'] WHERE source = 'seed' AND "userId" IS NULL AND name = 'Sincronizadas';
UPDATE "Recipe" SET "tags" = ARRAY['saludable','vegetariano'] WHERE source = 'seed' AND "userId" IS NULL AND name = 'Sopa de verduras';
UPDATE "Recipe" SET "tags" = ARRAY['rapido','economico'] WHERE source = 'seed' AND "userId" IS NULL AND name = 'Torta de jamón';
UPDATE "Recipe" SET "tags" = ARRAY['saludable','picante','rapido'] WHERE source = 'seed' AND "userId" IS NULL AND name = 'Fruta picada con chile';
UPDATE "Recipe" SET "tags" = ARRAY['rapido','economico'] WHERE source = 'seed' AND "userId" IS NULL AND name = 'Palomitas caseras';
UPDATE "Recipe" SET "tags" = ARRAY['saludable','rapido'] WHERE source = 'seed' AND "userId" IS NULL AND name = 'Yogurt con granola';
