import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
let token = "";
async function request(path, method = "GET", body, status = 200) {
  const r = await fetch("http://localhost:5000/api" + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token,
    },
    body: JSON.stringify(body),
  });
  const data = await r.json();
  assert.equal(r.status, status, path + " " + (data.error || r.status));
  return data;
}
assert.equal((await request("/categories")).length, 8);
assert.equal((await request("/banners")).length, 4);
assert.ok((await request("/products")).total >= 16);
await request("/cart", "GET", undefined, 401);
const credentials = {
  name: "Test Shopper",
  email: randomUUID() + "@example.com",
  password: randomUUID(),
};
const registered = await request("/auth/register", "POST", credentials, 201);
assert.ok(!("passwordHash" in registered.user));
token = (await request("/auth/login", "POST", credentials)).token;
assert.equal((await request("/auth/me")).email, credentials.email);
const [p] = (
  await request(
    "/products?category=electronics&search=phone&sort=price_asc&limit=1",
  )
).items;
const line = { productId: p.id, selectedColor: p.colors[0].name, quantity: 1 };
const [item] = await request("/cart", "POST", [line]);
assert.equal((await request("/cart", "POST", line))[0].quantity, 2);
await request("/cart/" + item.id, "PATCH", { quantity: 1 });
await request("/cart/" + item.id, "DELETE");
assert.equal((await request("/cart")).length, 0);
await request("/cart", "POST", line);
const address = {
  shippingAddress: "Test address, Pune 411001",
  totalAmount: 1,
};
await request(
  "/orders",
  "POST",
  { ...address, buyNow: { ...line, quantity: 99 } },
  409,
);
const order = await request("/orders", "POST", address, 201);
assert.equal(order.totalAmount, p.price);
assert.equal((await request("/products/" + p.slug)).stock, p.stock - 1);
assert.equal((await request("/cart")).length, 0);
assert.equal((await request("/orders"))[0].items[0].unitPrice, p.price);
console.log("Store API smoke test passed");
const filtered = await request("/products?model=1&maxPrice=2000&inStock=1");
assert.ok(
  filtered.items.length &&
    filtered.items.every(
      (p) => p.stock > 0 && p.price <= 2000 && p.model3dType !== "photo",
    ),
);
await request("/products?maxPrice=-50", "GET", undefined, 400);
