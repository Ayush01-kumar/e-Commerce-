# Ayush

**[Open Ayush on localhost:3000](http://localhost:3000)** · [First-time setup](#first-run-on-macos)

After setup, start PostgreSQL and run `npm run dev` from the repository root. Keep the terminal running and open the link on the same computer. Next.js automatically updates the page when you save frontend changes. Refresh the page after API changes to fetch fresh data.

Next.js App Router storefront and Express REST API in npm workspaces. Prices are whole Indian rupees. Checkout records a pending cash-on-delivery order. There is no card processing or fulfilment service.

## First run on macOS

Use Node 22.14+ on the 22.x line, npm, OpenSSL and running Docker Desktop. Run from the Git repository root. The database container binds only to loopback. The example credentials are for local development only.

```sh
cd /Users/ayushrajput/Desktop/Amazon_clone/e-Commerce-
docker run --name ayush-postgres -e POSTGRES_PASSWORD=ayushdev -e POSTGRES_DB=ayush -p 127.0.0.1:5433:5432 -v ayush-data:/var/lib/postgresql/data -d postgres:16
until docker exec ayush-postgres pg_isready -U postgres -d ayush; do sleep 1; done
if [ ! -f backend/.env ]; then
  cp backend/.env.example backend/.env
  echo "JWT_SECRET=$(openssl rand -hex 32)" >> backend/.env
fi
npm install
npm run db
npm run check
npm run dev
```

Open [Ayush](http://localhost:3000) and [categories](http://localhost:5000/api/categories). On later runs use `docker start ayush-postgres` and `npm run dev`. Stop both apps with Ctrl+C. If using an existing PostgreSQL server, skip Docker and set DATABASE_URL in backend/.env to an empty development database.

The db script runs Prisma generate, migrate deploy and tsx prisma/seed.ts in backend. Reseeding updates sample catalogue details and preserves existing stock. Run only against a demo database. For schema changes run `npm exec -w backend -- prisma migrate dev --name change`.

## Verification

With the API running, execute in a second terminal against the demo database only. This creates a test account and order and consumes one stock unit.

```sh
node backend/smoke.mjs
```

Check the site at desktop and mobile widths. Search for Nova, rotate and zoom the phone, switch finishes and reset. Add it as a guest, register and confirm the merged cart. Buy another product directly and confirm the first remains in the cart. Check order history. Disable WebGL and reload to test tilt fallback.

For a production build stop dev first, then run the following from the repository root.

```sh
npm run check
npm run build
npm start
```

## Configuration and launch limits

- Set WEB_ORIGIN to the frontend origin and NEXT_PUBLIC_API_URL to the public API URL including /api before building. Express defaults to port 5000. JWTs expire after one day and live in sessionStorage. The guest cart and Indian PIN preference use localStorage. The PIN is a preference only.
- Auth uses POST /api/auth/register or /api/auth/login with email and password, plus name for registration. Use Authorization Bearer with the returned token for /api/auth/me, /api/cart and /api/orders. See backend/smoke.mjs for request examples.
- GET /api/products supports search, category, page, limit and sort (price_asc, price_desc, rating or deals). POST /api/cart accepts one line or an array for atomic guest merging. POST /api/orders accepts shippingAddress and optional buyNow line. Serializable conflicts return HTTP 409.
- Homepage banners use the Express route. Photos are external Unsplash references with a local fallback. Replace them with verified product photography before selling. Hero previews use CSS transforms. The product stage uses illustrative procedural geometry or a tilting photo. Put a GLB in frontend/public/models and set model3dType to /models/name.glb to use an original asset.
- Replace sample ratings, inventory, promotional dates and informational policy pages. Registry, seller programmes, gift cards and returns are informational only. Add operational support, fulfilment, checkout idempotency, monitoring, database backups, HTTPS and appropriate privacy controls before public launch. Use unique secrets and a restricted database role. Commit the generated package-lock.json after successful installation and use npm ci for reproducible builds.
