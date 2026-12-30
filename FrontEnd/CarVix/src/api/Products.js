const productsUrl = "http://localhost:8000/api/products";

export default async function getProducts(params, signal) {
  const query = new URLSearchParams(params);
  // Laravel reads repeated values as arrays when the key ends in [].
  for (const key of [
    "category",
    "subcategory",
    "position_axle",
    "position_side",
    "part_type",
    "condition",
    "manufacturer_id",
  ]) {
    const values = query.getAll(key);
    if (values.length < 2) continue;
    query.delete(key);
    for (const value of values) query.append(key + "[]", value);
  }
  if (query.has("q")) {
    query.set("search", query.get("q"));
    query.delete("q");
  }
  query.set("shop", "1");
  query.set("per_page", "8");
  const res = await fetch(productsUrl + "?" + query, {
    credentials: "include",
    signal,
    headers: { Accept: "application/json" },
  });
  if (query.has("vehicle_id") && [401, 404, 422].includes(res.status))
    throw new Error(
      "Check your active car in Garage or turn off Fits my car only.",
    );
  if (res.status === 422)
    throw new Error("Check the selected filters and price range.");
  if (!res.ok) throw new Error("Could not load products. Please try again.");
  return res.json();
}

export async function getProduct(id, signal) {
  const res = await fetch(productsUrl + "/" + id, {
    signal,
    headers: { Accept: "application/json" },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Could not load product details.");
  const result = await res.json();
  return result.data;
}

// The landing page uses the public search without shop filters.
export async function searchProducts(term, signal) {
  const base = import.meta.env.VITE_API_URL || "/api";
  const response = await fetch(
    base + "/products?search=" + encodeURIComponent(term),
    {
      signal,
      headers: { Accept: "application/json" },
    },
  );
  if (!response.ok) throw new Error("Search unavailable");
  const result = await response.json();
  if (!Array.isArray(result.data)) throw new Error("Missing products");
  return result.data;
}
