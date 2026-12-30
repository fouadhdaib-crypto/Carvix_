import { useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";

const topics = [
  [
    "How do I save a part?",
    "Use the heart on a featured part to save it on this device.",
    "/shop/wishlist",
    "Wishlist",
  ],
  [
    "How do I remove a part from my cart?",
    "Use the trash icon on a cart item or the check mark on a saved featured part.",
    "/shop/cart",
    "Cart",
  ],
  [
    "Can I place an order?",
    "Sign in as a customer and check out with available items in your account cart. Device-only items are separate.",
    "/shop/cart",
    "Review cart",
  ],
  [
    "Which parts fit my car?",
    "Select a vehicle and check its compatibility. Demo links are unverified.",
    "/shop/garage",
    "Garage",
  ],
  [
    "Where can I track an order?",
    "Open an order to check its shipment status and tracking information when available.",
    "/shop/orders",
    "Orders",
  ],
];

export default function HelpPage() {
  const [search, setSearch] = useState("");
  const results = topics.filter((topic) =>
    topic.join(" ").toLowerCase().includes(search.trim().toLowerCase()),
  );
  return (
    <div className="shop-help">
      <h2>
        Help<em>.</em>
      </h2>
      <label>
        <Search />
        <input
          type="search"
          placeholder="Search help topics"
          aria-label="Search help topics"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </label>
      {results.map(([question, answer, path, label]) => (
        <details key={question}>
          <summary>{question}</summary>
          <p>{answer}</p>
          <Link to={path}>{label} →</Link>
        </details>
      ))}
      {!results.length && (
        <p role="status">
          No topics found.{" "}
          <button onClick={() => setSearch("")}>Clear search</button>
        </p>
      )}
    </div>
  );
}
