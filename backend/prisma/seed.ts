import "dotenv/config";
import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
const photo = (id: string) =>
  "https://images.unsplash.com/photo-" +
  id +
  "?auto=format&fit=crop&w=1100&q=85";
const groups = [
  ["Clothes", "clothes", "1441986300917-64674bd600d8"],
  ["Health & Personal Care", "health", "1556228578-8c89e6adf883"],
  ["Furniture", "furniture", "1600210492486-724fe5c67fb0"],
  ["Electronics", "electronics", "1511707171634-5f897ff02aa9"],
  ["Beauty picks", "beauty", "1522335789203-aabd1fc54bc9"],
  ["Books", "books", "1497633762265-9d179a990aa6"],
  ["New Arrival in Toys", "toys", "1558060370-d644479cb6f7"],
  ["Glasses & Lens", "glasses", "1511499767150-a48a237f0083"],
];
const goods: [string, number, string, string, string][] = [
  [
    "Denim Pants",
    1299,
    "photo",
    "1542272604-787c3835535d",
    "Straight fit cotton denim with five pockets and a mid-rise waist.",
  ],
  [
    "Everyday Cotton Tee",
    599,
    "photo",
    "1521572163474-6864f9cf17ab",
    "Breathable jersey knit with a ribbed crew neck.",
  ],
  [
    "Daily Hydration Lotion",
    399,
    "bottle",
    "1608248543803-ba4f8c70ae0b",
    "Lightweight body lotion in a 200 ml bottle.",
  ],
  [
    "Botanical Cleanser",
    549,
    "bottle",
    "1556228578-8c89e6adf883",
    "Gentle foaming face wash, 150 ml.",
  ],
  [
    "Lounge Chair",
    7599,
    "chair",
    "1567538096630-e0c55bd6374c",
    "Padded reading chair with solid wood legs and woven upholstery.",
  ],
  [
    "Home Decor",
    1799,
    "photo",
    "1600210492486-724fe5c67fb0",
    "Pair of woven cushion covers, 45 × 45 cm. Inserts sold separately.",
  ],
  [
    "Nova 5G Smartphone",
    23999,
    "phone",
    "1511707171634-5f897ff02aa9",
    "6.5 inch OLED display, 128 GB storage and dual rear cameras.",
  ],
  [
    "Studio Wireless Headphones",
    2999,
    "photo",
    "1505740420928-5e560c06d30e",
    "Over-ear cushions, USB-C charging and 30 hours of playback.",
  ],
  [
    "Silk Lip Colour",
    699,
    "photo",
    "1586495777744-4413f21062fa",
    "Satin finish lipstick with a creamy texture, 4 g.",
  ],
  [
    "Glow Makeup Palette",
    999,
    "box",
    "1522335789203-aabd1fc54bc9",
    "Twelve matte and shimmer shades in a travel case.",
  ],
  [
    "The Design Journal",
    449,
    "book",
    "1544716278-ca5e3f4abd8c",
    "A5 clothbound sketch journal with 160 blank pages.",
  ],
  [
    "Stories of India",
    599,
    "book",
    "1497633762265-9d179a990aa6",
    "Illustrated hardcover anthology of regional folk tales, 240 pages.",
  ],
  [
    "Wooden Building Blocks",
    899,
    "box",
    "1558060370-d644479cb6f7",
    "Thirty assorted shapes in a storage box. Ages 4+.",
  ],
  [
    "Classic Teddy Bear",
    799,
    "photo",
    "1559454403-b8fb88521f11",
    "Soft 30 cm plush bear with embroidered details. Ages 3+.",
  ],
  [
    "Coast Sunglasses",
    1499,
    "glasses",
    "1511499767150-a48a237f0083",
    "Round tinted lenses in a lightweight frame, 52 mm.",
  ],
  [
    "Metro Reading Frames",
    1199,
    "glasses",
    "1574258495973-f010dfbb5371",
    "Slim round frames with clear demo lenses and a folding case.",
  ],
];
async function seed() {
  for (const [i, [name, slug, image]] of groups.entries()) {
    const id = String(i + 1);
    const data = {
      name,
      slug,
      imageUrl: photo(image),
      badgeText:
        i === 2 || i === 3 || i === 7 ? "Interactive Model" : "View in 3D",
    };
    await db.category.upsert({
      where: { id },
      create: { id, ...data },
      update: data,
    });
  }
  for (const [
    i,
    [title, price, model3dType, image, description],
  ] of goods.entries()) {
    const slug = title.toLowerCase().replaceAll(" ", "-");
    const discountPercent = [35, 40, 30, 20, 25, 30, 25, 20][i % 8];
    const data = {
      slug,
      title,
      price,
      description,
      model3dType,
      discountPercent,
      mrp: Math.round((price * 100) / (100 - discountPercent)),
      rating: 4.2 + (i % 7) / 10,
      reviewCount: 112 + i * 37,
      imageUrl: photo(image),
      categoryId: String(1 + Math.floor(i / 2)),
      colors: [
        { name: "Midnight", hex: "#223650" },
        { name: "Rose", hex: "#bd5265" },
        { name: "Sage", hex: "#80a495" },
      ],
    };
    await db.product.upsert({
      where: { slug },
      create: { id: slug, stock: 35, ...data },
      update: data,
    });
  }
}
seed().finally(() => db.$disconnect());
