-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'USER',
    "phone" TEXT,
    "avatar" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resetToken" TEXT,
    "resetTokenExpiry" DATETIME
);

-- CreateTable
CREATE TABLE "Kos" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "price" INTEGER NOT NULL,
    "roomSize" TEXT NOT NULL,
    "latitude" REAL NOT NULL DEFAULT 0,
    "longitude" REAL NOT NULL DEFAULT 0,
    "address" TEXT NOT NULL,
    "genderType" TEXT NOT NULL,
    "campus" TEXT NOT NULL,
    "phone" TEXT,
    "booking_url" TEXT,
    "transit" TEXT NOT NULL DEFAULT 'Ojek online/kendaraan pribadi',
    "rating" REAL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "finalScore" REAL,
    "ranking" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "kode" TEXT,
    "jarakKm" REAL,
    "panjangM" REAL,
    "lebarM" REAL,
    "fasilitasLevel" INTEGER,
    "fasilitasTeks" TEXT,
    "dipilih" BOOLEAN NOT NULL DEFAULT true,
    "ownerId" TEXT,
    CONSTRAINT "Kos_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "KosImage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kosId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "KosImage_kosId_fkey" FOREIGN KEY ("kosId") REFERENCES "Kos" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Facility" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "icon" TEXT,
    "type" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "KosFacility" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kosId" TEXT NOT NULL,
    "facilityId" TEXT NOT NULL,
    CONSTRAINT "KosFacility_kosId_fkey" FOREIGN KEY ("kosId") REFERENCES "Kos" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "KosFacility_facilityId_fkey" FOREIGN KEY ("facilityId") REFERENCES "Facility" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Criteria" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "weight" REAL NOT NULL,
    "attribute" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "RatingKecocokan" (
    "kosId" TEXT NOT NULL,
    "criteriaCode" TEXT NOT NULL,
    "nilai" INTEGER NOT NULL,

    PRIMARY KEY ("kosId", "criteriaCode"),
    CONSTRAINT "RatingKecocokan_kosId_fkey" FOREIGN KEY ("kosId") REFERENCES "Kos" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "RatingKecocokan_criteriaCode_fkey" FOREIGN KEY ("criteriaCode") REFERENCES "Criteria" ("code") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SubCriteria" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "criteriaId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    CONSTRAINT "SubCriteria_criteriaId_fkey" FOREIGN KEY ("criteriaId") REFERENCES "Criteria" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Kos_slug_key" ON "Kos"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Kos_kode_key" ON "Kos"("kode");

-- CreateIndex
CREATE UNIQUE INDEX "Criteria_code_key" ON "Criteria"("code");
