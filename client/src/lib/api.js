export const BASE_URL = "/api";

let refreshing;

export async function apiFetch(path, options = {}, retry = true) {
  const isForm = options.body instanceof FormData;
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...options,
      credentials: "include",
      headers:
        options.body && !isForm
          ? { "Content-Type": "application/json", ...options.headers }
          : options.headers,
    });
  } catch {
    throw Object.assign(
      new Error("تعذر الاتصال بالخادم. تحقق من اتصال الإنترنت وحاول مرة أخرى."),
      {
        code: "NETWORK_ERROR",
        status: 0,
      },
    );
  }
  const data =
    response.status === 204 ? null : await response.json().catch(() => null);

  if (response.status === 401 && data?.code === "TOKEN_EXPIRED" && retry) {
    refreshing ??= apiFetch("/auth/refresh", { method: "POST" }, false).finally(
      () => {
        refreshing = null;
      },
    );
    await refreshing;
    return apiFetch(path, options, false);
  }
  if (!response.ok) {
    const message =
      data?.message ||
      (response.status >= 500
        ? "حدث خطأ في الخادم. حاول مرة أخرى لاحقًا."
        : "تعذر إتمام الطلب. حاول مرة أخرى.");
    throw Object.assign(new Error(message), data, { status: response.status });
  }
  return data;
}

export const login = (username, password) =>
  apiFetch("/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
export const getCurrentUser = () => apiFetch("/auth/me");
export const logoutUser = () => apiFetch("/auth/logout", { method: "POST" });
export const getAnnouncements = () => apiFetch("/announcements?scope=forYou");
export const getGeneralAnnouncements = () =>
  apiFetch("/announcements?scope=general");
export const getCourses = () => apiFetch("/courses");
export const getAssignments = ({ courseId, limit } = {}) =>
  apiFetch(`/assignments${queryString({ courseId, limit })}`);
export const getMaterials = ({ courseId, lectureId, limit } = {}) =>
  apiFetch(`/materials${queryString({ courseId, lectureId, limit })}`);
export const getLecture = (id) => apiFetch(`/lectures/${id}`);
export const getAttendance = (id) => apiFetch(`/lectures/${id}/attendance`);
export const saveAttendance = (id, presentStudentIds) =>
  apiFetch(`/lectures/${id}/attendance`, {
    method: "PUT",
    body: JSON.stringify({ presentStudentIds }),
  });
export const changePassword = (body) =>
  apiFetch("/auth/password", { method: "PUT", body: JSON.stringify(body) });
export const getSubmissions = (id) =>
  apiFetch(`/assignments/${id}/submissions`);

export const createAnnouncement = (body) =>
  apiFetch("/announcements", { method: "POST", body: JSON.stringify(body) });
export const deleteAnnouncement = (id) =>
  apiFetch(`/announcements/${id}`, { method: "DELETE" });
export const updateLecture = (id, body) =>
  apiFetch(`/lectures/${id}`, { method: "PATCH", body: JSON.stringify(body) });
export const createAssignment = (body) =>
  apiFetch("/assignments", { method: "POST", body: JSON.stringify(body) });
export const updateAssignment = (id, body) =>
  apiFetch(`/assignments/${id}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
export const deleteAssignment = (id) =>
  apiFetch(`/assignments/${id}`, { method: "DELETE" });
export const submitAssignment = (id, file) => {
  const body = new FormData();
  body.append("file", file);
  return apiFetch(`/assignments/${id}/submission`, { method: "PUT", body });
};
export const uploadMaterial = (values, file) => {
  const body = new FormData();
  Object.entries(values).forEach(
    ([key, value]) => value !== "" && value != null && body.append(key, value),
  );
  body.append("file", file);
  return apiFetch("/materials", { method: "POST", body });
};
export const updateMaterial = (id, body) =>
  apiFetch(`/materials/${id}`, { method: "PATCH", body: JSON.stringify(body) });
export const deleteMaterial = (id) =>
  apiFetch(`/materials/${id}`, { method: "DELETE" });
export const createUser = (body) =>
  apiFetch("/users", { method: "POST", body: JSON.stringify(body) });
export const updateUserRole = (id, role) =>
  apiFetch(`/users/${id}`, { method: "PATCH", body: JSON.stringify({ role }) });

function queryString(params) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "")
      search.set(key, value);
  });
  const value = search.toString();
  return value ? `?${value}` : "";
}

export function getTimeTable(from, to) {
  const start = new Date();
  start.setDate(start.getDate() - start.getDay());
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  const date = (value) => value.toISOString().slice(0, 10);
  return apiFetch(
    `/lectures?from=${typeof from === "string" ? from : date(start)}&to=${typeof to === "string" ? to : date(end)}`,
  );
}
