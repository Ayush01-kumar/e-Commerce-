const topics: Record<string, string> = {
  "Customer Service":
    "Check Your Orders for order status. For changes, contact the store operator with your order number.",
  Registry:
    "Browse categories and save items in your cart. Shared registries are unavailable.",
  "Gift Cards":
    "Gift cards are currently unavailable. Orders use cash on delivery.",
  Sell: "Seller registration is closed. Only the store operator manages the catalogue.",
  "Become an Affiliate": "Affiliate enrolment is closed.",
  "About Ayush":
    "Ayush is an Indian shopping project with interactive product previews.",
  "Payment methods":
    "Pay in rupees on delivery. We do not collect card numbers.",
  "Returns & Replacements":
    "Keep your order number and contact the store operator. Online returns are unavailable.",
  Conditions:
    "Models illustrate shape and colour. Check product descriptions before ordering.",
  Privacy:
    "Guest cart and PIN stay in this browser. Account details, orders and delivery addresses are stored on the server.",
};
export default async function Info({
  searchParams,
}: {
  searchParams: Promise<{ topic: string }>;
}) {
  const { topic } = await searchParams;
  return (
    <div className="panel">
      <h2>{topic}</h2>
      <p>
        {Object.hasOwn(topics, topic) ? topics[topic] : "Explore the store."}
      </p>
      <a href="/products">Shop products →</a>
    </div>
  );
}
