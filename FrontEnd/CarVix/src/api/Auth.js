import getCsrfToken from "../utils/getCsrfToken";

export async function getCurrentUser() {
  const response = await fetch("http://localhost:8000/api/user", {
    credentials: "include",
    headers: { Accept: "application/json" },
  });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error("Session unavailable");
  return response.json();
}

export async function login(email, password) {
  const token = await getCsrfToken();
  const response = await fetch("http://localhost:8000/login", {
    method: "POST",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-XSRF-TOKEN": token,
    },
    body: JSON.stringify({ email: email.trim(), password }),
  });
  if (response.status !== 204)
    throw new Error("Sign-in failed. Check your details and try again.");
  // Laravel returns an empty response after login.
  const user = await getCurrentUser();
  if (!user) throw new Error("Could not verify your session.");
  return user;
}

export async function signOut() {
  const token = await getCsrfToken();

  const res = await fetch("http://localhost:8000/logout", {
    method: "POST",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "X-XSRF-TOKEN": token,
    },
  });

  if (res.status !== 204 && res.status !== 401) throw Error("Logout failed");

  localStorage.removeItem("UserData");
}
