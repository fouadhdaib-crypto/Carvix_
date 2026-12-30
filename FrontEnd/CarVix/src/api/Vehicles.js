import getCsrfToken from "../utils/getCsrfToken";

const carsUrl = "http://localhost:8000/api/customer/cars";

export async function getVehicleOptions(signal) {
  const res = await fetch("http://localhost:8000/api/vehicle-options", {
    signal,
  });
  if (!res.ok) throw new Error("Vehicle options unavailable");
  return res.json();
}

export async function saveGarageCar(variantId, year) {
  const token = await getCsrfToken();
  const res = await fetch(carsUrl, {
    method: "POST",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-XSRF-TOKEN": token,
    },
    body: JSON.stringify({ variant_id: variantId, year }),
  });
  if (!res.ok) throw new Error("Could not save vehicle");
}
