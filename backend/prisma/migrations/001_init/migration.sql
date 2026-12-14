CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN');
CREATE TYPE "Status" AS ENUM ('PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED');
CREATE TABLE "User" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL UNIQUE,
  "passwordHash" TEXT NOT NULL,
  "role" "Role" NOT NULL DEFAULT 'USER',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE "Category" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL UNIQUE,
  "imageUrl" TEXT NOT NULL,
  "badgeText" TEXT NOT NULL
);
CREATE TABLE "Product" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "title" TEXT NOT NULL,
  "slug" TEXT NOT NULL UNIQUE,
  "description" TEXT NOT NULL,
  "price" INTEGER NOT NULL,
  "mrp" INTEGER NOT NULL,
  "discountPercent" INTEGER NOT NULL,
  "stock" INTEGER NOT NULL,
  "rating" DOUBLE PRECISION NOT NULL,
  "reviewCount" INTEGER NOT NULL,
  "imageUrl" TEXT NOT NULL,
  "model3dType" TEXT NOT NULL,
  "colors" JSONB NOT NULL,
  "categoryId" TEXT NOT NULL,
  FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON UPDATE CASCADE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE "CartItem" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "userId" TEXT NOT NULL,
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON UPDATE CASCADE,
  "productId" TEXT NOT NULL,
  FOREIGN KEY ("productId") REFERENCES "Product"("id") ON UPDATE CASCADE,
  "selectedColor" TEXT NOT NULL,
  "quantity" INTEGER NOT NULL,
  UNIQUE ("userId","productId","selectedColor")
);
CREATE TABLE "Order" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "userId" TEXT NOT NULL,
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON UPDATE CASCADE,
  "totalAmount" INTEGER NOT NULL,
  "status" "Status" NOT NULL DEFAULT 'PENDING',
  "shippingAddress" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE "OrderItem" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "orderId" TEXT NOT NULL,
  FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON UPDATE CASCADE,
  "productId" TEXT NOT NULL,
  FOREIGN KEY ("productId") REFERENCES "Product"("id") ON UPDATE CASCADE,
  "title" TEXT NOT NULL,
  "selectedColor" TEXT NOT NULL,
  "quantity" INTEGER NOT NULL,
  "unitPrice" INTEGER NOT NULL
);
CREATE INDEX "Order_userId_createdAt_idx" ON "Order" ("userId","createdAt");
