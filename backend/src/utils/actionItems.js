function normalizeActionItems(items) {
  if (!Array.isArray(items)) return [];

  return items
    .map((item) => {
      if (typeof item === "string" && item.trim()) {
        return { task: item.trim(), deadline: "" };
      }
      if (item && typeof item === "object") {
        const task = (item.task || item.title || item.action || "").trim();
        const deadline = (item.deadline || "").trim();
        if (task) return { task, deadline };
      }
      return null;
    })
    .filter(Boolean);
}

function formatActionItem(item) {
  const normalized = typeof item === "string" ? { task: item, deadline: "" } : item;
  if (!normalized?.task) return "";
  if (normalized.deadline) {
    return `${normalized.task} (Due: ${normalized.deadline})`;
  }
  return normalized.task;
}

module.exports = {
  normalizeActionItems,
  formatActionItem,
};
