const ordersUrl = "http://localhost:8000/api/customer/orders";

async function requestOrders(url, signal) {
  const response = await fetch(url, {
    credentials: "include",
    headers: { Accept: "application/json" },
    signal,
  });

  if (response.status === 401)
    throw new Error("Your session expired. Please log in again.");
  if (response.status === 404) throw new Error("Order not found.");
  if (!response.ok) throw new Error("Could not load orders. Please try again.");
  return response.json();
}

export function getOrders(search, status, page, signal) {
  const params = new URLSearchParams({ page });
  if (search) params.set("search", search);
  if (status) params.set("status", status);
  return requestOrders(ordersUrl + "?" + params, signal);
}

export async function getOrder(id, signal) {
  const result = await requestOrders(ordersUrl + "/" + id, signal);
  return result.data;
}
