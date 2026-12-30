import getCsrfToken from "../utils/getCsrfToken";

const server = "http://localhost:8000";
const api = "/api/customer";

async function request(path, method = "GET", body, signal) {
  const headers = { Accept: "application/json" };
  if (method !== "GET") {
    headers["X-XSRF-TOKEN"] = await getCsrfToken();
  }
  if (body) headers["Content-Type"] = "application/json";

  const res = await fetch(server + path, {
    method,
    credentials: "include",
    headers,
    body: JSON.stringify(body),
    signal,
  });
  if (res.status === 401 || res.status === 419) {
    throw new Error("Session expired. Please sign in again.");
  }
  if (
    res.redirected ||
    !res.headers.get("content-type")?.includes("application/json")
  ) {
    throw new Error("Unexpected response. Please try again.");
  }
  const result = await res.json();
  if (!res.ok) {
    const errors = Object.values(result.errors || {});
    throw new Error(
      errors[0]?.[0] ||
        (res.status < 500 && result.message) ||
        "Could not complete the request.",
    );
  }
  return result.data;
}

// Laravel creates the customer's cart on the first request.
export function getCart(signal) {
  return request(api + "/cart", "GET", undefined, signal);
}

export function addToCart(productId, quantity = 1) {
  return request(api + "/cart/items", "POST", {
    product_id: productId,
    quantity,
  });
}

// Updates and removals use the cart line ID, not the product ID.
export function updateCartItem(itemId, quantity) {
  return request(api + "/cart/items/" + itemId, "PATCH", { quantity });
}

export function removeCartItem(itemId) {
  return request(api + "/cart/items/" + itemId, "DELETE");
}

export function clearCart() {
  return request(api + "/cart/items", "DELETE");
}

// Only call after checkout review. Reuse the same key when retrying an order.
export function simulatePayment(addressId, idempotencyKey) {
  return request(api + "/payments/simulate", "POST", {
    address_id: addressId,
    idempotency_key: idempotencyKey,
  });
}

export function getPayment(paymentId) {
  return request(api + "/payments/" + paymentId);
}

export function getCheckout(step, signal) {
  const query = step ? "?step=" + encodeURIComponent(step) : "";
  return request("/shop/checkout/state" + query, "GET", undefined, signal);
}

export function advanceCheckout(data) {
  return request("/shop/checkout/advance", "POST", data);
}

export function saveAddress(address) {
  return request("/api/addresses", "POST", address);
}
