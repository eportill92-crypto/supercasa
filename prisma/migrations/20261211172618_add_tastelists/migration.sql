-- CreateTable
CREATE TABLE "Tastelist" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "coverEmoji" TEXT NOT NULL DEFAULT '🍽️',
    "coverColor" TEXT NOT NULL DEFAULT 'brand',
    "visibility" TEXT NOT NULL DEFAULT 'privada',
    "shareSlug" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Tastelist_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TastelistItem" (
    "id" TEXT NOT NULL,
    "tastelistId" TEXT NOT NULL,
    "recipeId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "addedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TastelistItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TastelistFollow" (
    "id" TEXT NOT NULL,
    "tastelistId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "followedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TastelistFollow_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Tastelist_shareSlug_key" ON "Tastelist"("shareSlug");

-- CreateIndex
CREATE UNIQUE INDEX "TastelistItem_tastelistId_recipeId_key" ON "TastelistItem"("tastelistId", "recipeId");

-- CreateIndex
CREATE UNIQUE INDEX "TastelistFollow_tastelistId_userId_key" ON "TastelistFollow"("tastelistId", "userId");

-- AddForeignKey
ALTER TABLE "Tastelist" ADD CONSTRAINT "Tastelist_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TastelistItem" ADD CONSTRAINT "TastelistItem_tastelistId_fkey" FOREIGN KEY ("tastelistId") REFERENCES "Tastelist"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TastelistItem" ADD CONSTRAINT "TastelistItem_recipeId_fkey" FOREIGN KEY ("recipeId") REFERENCES "Recipe"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TastelistFollow" ADD CONSTRAINT "TastelistFollow_tastelistId_fkey" FOREIGN KEY ("tastelistId") REFERENCES "Tastelist"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TastelistFollow" ADD CONSTRAINT "TastelistFollow_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

