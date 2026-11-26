export const BASE_URL = "http://localhost:3000/api";

export async function apiFetch(endpoint, options) {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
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

export async function getAnnouncements() {
  try {
    const res = await fetch(`${BASE_URL}/announcements?scope=forYou`, {
      credentials: "include",
    });

    const data = await res.json();

    if (!data.length) throw new Error("تعزر تحميل الاعلانات!!!");

    return data;
  } catch (err) {
    console.log(err);
  }
}

export async function getGeneralAnnouncements() {
  try {
    const res = await fetch(`${BASE_URL}/announcements?scope=general`, {
      credentials: "include",
    });

    const data = await res.json();

    if (!data.length) throw new Error("تعزر تحميل الاعلانات!!!");

    return data;
  } catch (err) {
    console.log(err);
  }
}

export async function getTimeTable() {
  try {
    const res = await fetch(`${BASE_URL}/lectures?from=&to=`, {
      credentials: "include",
    });

    const data = await res.json();

    if (!data.length) throw new Error("تعزر تحميل المحاضرات!!!");

    return data;
  } catch (err) {
    console.log(err);
  }
}

export async function getCourses() {
  try {
    const res = await fetch(`${BASE_URL}/courses`, {
      credentials: "include",
    });

    const data = await res.json();

    if (!data.length) throw new Error("تعزر تحميل المحاضرات!!!");

    return data;
  } catch (err) {
    console.log(err);
  }
}
