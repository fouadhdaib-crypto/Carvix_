import { confirmAction } from "../components/common/workspaceFeedback";
import { getProfile } from "./Profile";
import {
  getSellerProducts,
  getSellerOptions,
  createSellerProduct,
} from "./SellerProducts";
import getCsrfToken from "../utils/getCsrfToken";

export async function request(path, method = "GET", body, signal) {
  if (method === "GET") {
    if (path === "profile") return { data: await getProfile(signal) };
    if (path === "seller/products")
      return { data: await getSellerProducts(signal) };
    if (path === "seller/vehicle-options") return getSellerOptions(signal);
  }
  if (path === "seller/products" && method === "POST")
    return { data: await createSellerProduct(body) };
  const fields = body;
  const headers = { Accept: "application/json" };
  if (method !== "GET") headers["X-XSRF-TOKEN"] = await getCsrfToken();
  if (body && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }
  const response = await fetch("http://localhost:8000/api/" + path, {
    credentials: "include",
    method,
    headers,
    body,
    signal,
  });
  if (response.status === 204) return {};
  if (!response.headers.get("content-type")?.includes("json"))
    throw Error("Unexpected server response.");
  const result = await response.json();
  if (
    response.status === 409 &&
    result.affected_products_count &&
    !fields.confirm &&
    (await confirmAction(
      result.message + " Products affected: " + result.affected_products_count,
    ))
  )
    return request(path, method, { ...fields, confirm: true });
  if (!response.ok) throw Error(result.message || "Request failed.");
  if (Array.isArray(result)) return result[0];
  return result;
}
