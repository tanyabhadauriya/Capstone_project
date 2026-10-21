export const dateText = (value) =>
  value
    ? new Date(value).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      })
    : "Flexible";
export const units = (n) => `${n} ${n === 1 ? "portion" : "portions"}`;
export const initials = (name) =>
  (name || "FS")
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
