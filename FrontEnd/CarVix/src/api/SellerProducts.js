import getCsrfToken from "../utils/getCsrfToken";

const sellerUrl = "http://localhost:8000/api/seller";

async function request(path, options = {}) {
  const response = await fetch(sellerUrl + path, {
    credentials: "include",
    ...options,
    headers: { Accept: "application/json", ...options.headers },
  });
  const result = await response.json();
  if (!response.ok) {
    if (response.status === 422) throw new Error(result.message);
    throw new Error("Could not complete this request. Please try again.");
  }
  return result;
}

export function getSellerOptions(signal) {
  return request("/vehicle-options", { signal });
}

export async function getSellerProducts(signal) {
  const result = await request("/products", { signal });
  return result.data;
}

export async function createSellerProduct(body) {
  const token = await getCsrfToken();
  const result = await request("/products", {
    method: "POST",
    body,
    headers: { "X-XSRF-TOKEN": token },
  });
  return result.data;
}
