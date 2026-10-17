CREATE TABLE "product_ad" (
    "id" TEXT NOT NULL,
    "productName" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "audience" TEXT NOT NULL,
    "style" TEXT NOT NULL,
    "storyboard" JSONB NOT NULL,
    "assets" JSONB NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_ad_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "product_ad_userId_idx" ON "product_ad"("userId");

ALTER TABLE "product_ad" ADD CONSTRAINT "product_ad_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
