export default async function getCsrfToken() {
  const res = await fetch("http://localhost:8000/sanctum/csrf-cookie", {
    credentials: "include",
  });

  if (!res.ok) throw new Error("Failed to get CSRF cookie");

  const token = document.cookie
    .split("; ")
    .find(cookie => cookie.startsWith("XSRF-TOKEN="))
    ?.split("=")[1];

  if (!token) throw new Error("CSRF token missing");

  return decodeURIComponent(token);
}