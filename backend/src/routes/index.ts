import { Router } from "express";
import { PrismaClient, Prisma } from "@prisma/client";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { z } from "zod";
const db = new PrismaClient();
const secret = z.string().min(32).parse(process.env.JWT_SECRET);
export const router = Router();
export class Problem extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
const profile = { id: true, name: true, email: true, role: true };
const credentials = z.object({
  email: z.string().trim().email().max(254).toLowerCase(),
  password: z
    .string()
    .min(8)
    .refine((s) => Buffer.byteLength(s) <= 72),
});
const session = (user: {
  id: string;
  name: string;
  email: string;
  role: string;
}) => ({
  user,
  token: jwt.sign({ sub: user.id }, secret, { expiresIn: "1d" }),
});
router.post("/auth/register", async (req, res) => {
  const { name, email, password } = credentials
    .extend({ name: z.string().trim().min(2).max(80) })
    .parse(req.body);
  res.status(201).json(
    session(
      await db.user.create({
        data: { name, email, passwordHash: await bcrypt.hash(password, 12) },
        select: profile,
      }),
    ),
  );
});
router.post("/auth/login", async (req, res) => {
  const { email, password } = credentials.parse(req.body);
  const row = await db.user.findUnique({ where: { email } });
  if (!row || !(await bcrypt.compare(password, row.passwordHash)))
    throw new Problem(401, "Invalid email or password");
  const { id, name, role } = row;
  res.json(session({ id, name, role, email }));
});
router.get("/banners", (_, res) => {
  res.json([
    [
      "Ayush 30%-40% OFF",
      "FROM 12TH JULY – 22ND JULY",
      "clothes",
      "SHOP NOW",
      "denim-pants",
      "home-decor",
    ],
    [
      "Up to 25% Off Smartphones & Audio",
      "ELECTRONICS",
      "electronics",
      "Shop electronics",
      "nova-5g-smartphone",
    ],
    [
      "Modern Living 3D Room Preview",
      "FURNITURE",
      "furniture",
      "Explore furniture",
      "lounge-chair",
    ],
    [
      "Virtual 3D Frame Showcase",
      "GLASSES & LENS",
      "glasses",
      "Explore frames",
      "coast-sunglasses",
    ],
  ]);
});
router.get("/categories", async (_, res) => {
  res.json(await db.category.findMany({ orderBy: { id: "asc" } }));
});
router.get("/products", async (req, res) => {
  const { category, search, sort, page, limit, maxPrice, inStock, model } = z
    .object({
      maxPrice: z.coerce.number().int().positive().max(100000000).optional(),
      inStock: z.literal("1").optional(),
      model: z.literal("1").optional(),
      category: z.string().max(80).optional(),
      search: z.string().trim().max(100).optional(),
      sort: z.enum(["price_asc", "price_desc", "rating", "deals"]).optional(),
      page: z.coerce.number().int().min(1).max(10000).default(1),
      limit: z.coerce.number().int().min(1).max(48).default(12),
    })
    .parse(req.query);
  const where: Prisma.ProductWhereInput = {
    price: maxPrice ? { lte: maxPrice } : undefined,
    stock: inStock ? { gt: 0 } : undefined,
    model3dType: model ? { not: "photo" } : undefined,
    category: category ? { slug: category } : undefined,
    title: { contains: search || "", mode: "insensitive" },
  };
  const order: Prisma.ProductOrderByWithRelationInput =
    sort === "rating"
      ? { rating: "desc" }
      : sort && sort !== "deals"
        ? { price: sort === "price_asc" ? "asc" : "desc" }
        : { discountPercent: "desc" };
  const [items, total] = await db.$transaction([
    db.product.findMany({
      where,
      orderBy: [order, { id: "asc" }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.product.count({ where }),
  ]);
  res.json({ items, total, page, limit });
});
router.get("/products/:slug", async (req, res) => {
  const item = await db.product.findUnique({
    where: { slug: String(req.params.slug) },
    include: { category: true },
  });
  if (!item) throw new Problem(404, "Product unavailable");
  res.json(item);
});
router.use(async (req, res, next) => {
  let id: string;
  try {
    id = z.string().parse(
      jwt.verify(req.headers.authorization?.split(" ")[1] || "", secret, {
        algorithms: ["HS256"],
      }).sub,
    );
  } catch {
    throw new Problem(401, "Please sign in");
  }
  const user = await db.user.findUnique({ where: { id }, select: profile });
  if (!user) throw new Problem(401, "Please sign in");
  res.locals.user = user;
  next();
});
router.get("/auth/me", (_, res) => {
  res.json(res.locals.user);
});
const quantity = z.number().int().min(1).max(99);
const line = z.object({
  productId: z.string().max(100),
  selectedColor: z.string().max(40),
  quantity,
});
const cart = (userId: string) =>
  db.cartItem.findMany({
    where: { userId },
    include: { product: true },
    orderBy: { id: "asc" },
  });
router.get("/cart", async (_, res) => {
  res.json(await cart(res.locals.user.id));
});
const isolation = {
  isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
};
router.post("/cart", async (req, res) => {
  const userId: string = res.locals.user.id;
  const lines = z.union([line, z.array(line).min(1).max(100)]).parse(req.body);
  await db.$transaction(async (tx) => {
    for (const { productId, selectedColor, quantity } of Array.isArray(lines)
      ? lines
      : [lines]) {
      const p = await tx.product.findUnique({ where: { id: productId } });
      if (
        !p ||
        !(p.colors as { name: string }[]).some((c) => c.name === selectedColor)
      )
        throw new Problem(400, "Invalid variant");
      const key = { userId, productId, selectedColor };
      const item = await tx.cartItem.upsert({
        where: { userId_productId_selectedColor: key },
        create: { ...key, quantity },
        update: { quantity: { increment: quantity } },
      });
      if (item.quantity > Math.min(99, p.stock))
        throw new Problem(409, "Insufficient stock");
    }
  }, isolation);
  res.json(await cart(userId));
});
router.patch("/cart/:itemId", async (req, res) => {
  const userId: string = res.locals.user.id;
  const n = quantity.parse(req.body?.quantity);
  const result = await db.cartItem.updateMany({
    where: {
      id: String(req.params.itemId),
      userId,
      product: { stock: { gte: n } },
    },
    data: { quantity: n },
  });
  if (!result.count) throw new Problem(409, "Item unavailable");
  res.json(await cart(userId));
});
router.delete("/cart/:itemId", async (req, res) => {
  const userId: string = res.locals.user.id;
  await db.cartItem.deleteMany({
    where: { userId, id: String(req.params.itemId) },
  });
  res.json(await cart(userId));
});
router.get("/orders", async (_, res) => {
  res.json(
    await db.order.findMany({
      where: { userId: res.locals.user.id },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    }),
  );
});
router.post("/orders", async (req, res) => {
  const userId: string = res.locals.user.id;
  const { shippingAddress, buyNow } = z
    .object({
      shippingAddress: z.string().trim().min(12).max(500),
      buyNow: line.optional(),
    })
    .parse(req.body);
  const order = await db.$transaction(async (tx) => {
    const rows = buyNow
      ? [buyNow]
      : await tx.cartItem.findMany({
          where: { userId },
          orderBy: { productId: "asc" },
        });
    if (!rows.length) throw new Problem(400, "Cart is empty");
    const items = [];
    let totalAmount = 0;
    for (const { productId, quantity, selectedColor } of rows) {
      const p = await tx.product.findUnique({ where: { id: productId } });
      if (
        !p ||
        !(p.colors as { name: string }[]).some((c) => c.name === selectedColor)
      )
        throw new Problem(400, "Invalid variant");
      const result = await tx.product.updateMany({
        where: { id: productId, stock: { gte: quantity } },
        data: { stock: { decrement: quantity } },
      });
      if (!result.count) throw new Problem(409, p.title + " is low on stock");
      items.push({
        productId,
        selectedColor,
        quantity,
        unitPrice: p.price,
        title: p.title,
      });
      totalAmount += p.price * quantity;
    }
    if (!buyNow) await tx.cartItem.deleteMany({ where: { userId } });
    return tx.order.create({
      data: { userId, totalAmount, shippingAddress, items: { create: items } },
      include: { items: true },
    });
  }, isolation);
  res.status(201).json(order);
});
