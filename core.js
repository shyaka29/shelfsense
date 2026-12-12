(() => {
  "use strict";
  function validDate(value) {
    if (value === "") return true;
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00.000Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }
  function isItem(value) {
    return Boolean(value && typeof value === "object" && typeof value.id === "string" && value.id.length > 0 &&
      typeof value.name === "string" && value.name.trim().length > 0 &&
      typeof value.quantity === "number" && Number.isFinite(value.quantity) && value.quantity > 0 &&
      typeof value.unit === "string" && value.unit.trim().length > 0 &&
      typeof value.category === "string" && validDate(value.expires));
  }
  function dayDistance(dateString, now = new Date()) {
    if (!dateString) return null;
    const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const date = new Date(`${dateString}T00:00:00.000Z`);
    return Math.round((date.getTime() - todayUtc) / 86400000);
  }
  function status(item, now = new Date(), soonWindowDays = 5) {
    const days = dayDistance(item.expires, now);
    if (days === null) return "no-date";
    if (days < 0) return "expired";
    if (days <= soonWindowDays) return "soon";
    return "fresh";
  }
  const core = { validDate, isItem, dayDistance, status };
  if (typeof module !== "undefined" && module.exports) module.exports = core;
  else window.ShelfSenseCore = core;
})();
