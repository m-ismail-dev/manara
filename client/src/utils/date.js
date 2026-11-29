// Portal date display helpers.
export function formatDate(value) {
  return new Date(value).toLocaleString("ar-SD", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}
