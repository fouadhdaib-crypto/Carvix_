import getCsrfToken from "../utils/getCsrfToken";

const api = "http://localhost:8000/api";
const headers = { Accept: "application/json" };

export async function getProfile(signal) {
  const res = await fetch(api + "/profile", {
    credentials: "include",
    headers,
    signal,
  });
  if (!res.ok) throw new Error("Could not load your profile.");
  const result = await res.json();
  return result.data;
}

export async function getGarageCars(signal) {
  const res = await fetch(api + "/customer/cars", {
    credentials: "include",
    headers,
    signal,
  });
  if (!res.ok) throw new Error("Could not load your cars.");
  const result = await res.json();
  return result.data;
}

export async function setActiveCar(carId) {
  const token = await getCsrfToken();
  const res = await fetch(api + "/customer/cars/" + carId + "/active", {
    method: "PATCH",
    credentials: "include",
    headers: { ...headers, "X-XSRF-TOKEN": token },
  });
  if (!res.ok) throw new Error("Could not change the active car.");
  const result = await res.json();
  return result.data;
}

export async function uploadCarImage(carId, file) {
  const token = await getCsrfToken();
  const form = new FormData();
  form.append("image", file);

  const res = await fetch(api + "/customer/cars/" + carId + "/image", {
    method: "POST",
    credentials: "include",
    headers: { ...headers, "X-XSRF-TOKEN": token },
    body: form,
  });
  if (res.status === 422 || res.status === 413) {
    throw new Error("Choose a JPG, PNG or WebP photo up to 5 MB.");
  }
  if (!res.ok) throw new Error("Photo upload failed. Please try again.");
  const result = await res.json();
  return result.data;
}

export async function removeGarageCar(carId) {
  const token = await getCsrfToken();
  const response = await fetch(api + "/customer/cars/" + carId, {
    method: "DELETE",
    credentials: "include",
    headers: { ...headers, "X-XSRF-TOKEN": token },
  });
  if (!response.ok || response.redirected) {
    throw new Error("Could not remove the car. Please try again.");
  }
}
