-- Multi-súper: catálogo de tiendas + credenciales por tienda (antes una sola por usuario,
-- siempre La Comer). Escrita a mano (no con `prisma migrate dev`, que no corre en modo no
-- interactivo aquí) para no perder las credenciales ya guardadas en producción: agrega
-- storeId como nullable, rellena todas las filas existentes con "lacomer" (la única tienda
-- que existía) y solo DESPUÉS la vuelve NOT NULL y quita la columna vieja `provider`.

-- CreateTable
CREATE TABLE "Store" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "colorHex" TEXT NOT NULL,
    "automated" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Store_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Store_slug_key" ON "Store"("slug");

-- Semilla del catálogo (mismos valores que prisma/store-seeds.ts) con ids fijos, para que el
-- backfill de abajo los pueda referenciar sin tener que leerlos de vuelta.
INSERT INTO "Store" ("id", "slug", "name", "colorHex", "automated", "sortOrder") VALUES
    ('store_lacomer',  'lacomer',  'La Comer',  '#5b2366', true,  0),
    ('store_costco',   'costco',   'Costco',    '#005daa', false, 1),
    ('store_walmart',  'walmart',  'Walmart',   '#0071ce', false, 2),
    ('store_chedraui', 'chedraui', 'Chedraui',  '#e3001b', false, 3),
    ('store_fresko',   'fresko',   'Fresko',    '#2a9d3f', false, 4),
    ('store_otro',     'otro',     'Otro súper','#6b5a68', false, 5)
ON CONFLICT ("slug") DO NOTHING;

-- AlterTable: Product y Order ganan una tienda opcional (sin backfill necesario, ya eran
-- implícitamente "La Comer" pero no hay forma confiable de saberlo para pedidos/productos
-- viejos — se deja sin asignar y el usuario o la sugerencia automática lo llenan después).
ALTER TABLE "Product" ADD COLUMN "storeId" TEXT;
ALTER TABLE "Order" ADD COLUMN "storeId" TEXT;

-- AlterTable: Credential gana storeId, todavía nullable.
ALTER TABLE "Credential" ADD COLUMN "storeId" TEXT;

-- Backfill: toda credencial existente era de La Comer (provider tenía default "lacomer" y
-- nunca se usó otro valor en este código).
UPDATE "Credential" SET "storeId" = 'store_lacomer' WHERE "storeId" IS NULL;

-- Ahora que no quedan NULL, se puede exigir NOT NULL y quitar la columna vieja.
ALTER TABLE "Credential" ALTER COLUMN "storeId" SET NOT NULL;
ALTER TABLE "Credential" DROP COLUMN "provider";

-- DropIndex (una credencial por usuario) -> CreateIndex (una por usuario y tienda)
DROP INDEX "Credential_userId_key";
CREATE UNIQUE INDEX "Credential_userId_storeId_key" ON "Credential"("userId", "storeId");

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Order" ADD CONSTRAINT "Order_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Credential" ADD CONSTRAINT "Credential_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE CASCADE ON UPDATE CASCADE;
