export const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

export async function apiFetch(endpoint, options) {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      // ...options?.headers,
    },
  });

  const data = await response.json();

  return data;
}

export async function login(username, password) {
  return apiFetch("/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export async function getCurrentUser() {
  return apiFetch("/auth/me");
}

export async function logoutUser() {
  return apiFetch("/auth/logout", {
    method: "POST",
  });
}
