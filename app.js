(() => {
  "use strict";
  const STORAGE_KEY = "shelfsense.items.v1";
  const soonWindowDays = 5;
  const form = document.querySelector("#item-form");
  const list = document.querySelector("#item-list");
  const message = document.querySelector("#message");
  const search = document.querySelector("#search");
  const filter = document.querySelector("#status-filter");
  let items = readItems();

  function readItems() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(parsed) ? parsed.filter(isItem) : [];
    } catch {
      return [];
    }
  }

  function isItem(value) {
    const validDate = value?.expires === "" || (typeof value?.expires === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value.expires) && !Number.isNaN(new Date(`${value.expires}T00:00:00`).getTime()));
    return value && typeof value.id === "string" && value.id.length > 0 && typeof value.name === "string" && value.name.trim().length > 0 &&
      typeof value.quantity === "number" && Number.isFinite(value.quantity) && value.quantity > 0 && typeof value.unit === "string" &&
      typeof value.category === "string" && validDate;
  }

  function persist(nextItems = items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextItems));
      items = nextItems;
      return true;
    } catch {
      announce("Could not save. Browser storage may be full or disabled.", true);
      return false;
    }
  }

  function announce(text, isError = false) {
    message.textContent = text;
    message.classList.toggle("error", isError);
  }

  function dayDistance(dateString) {
    if (!dateString) return null;
    const today = new Date();
    const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    const date = new Date(`${dateString}T00:00:00`);
    return Math.round((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - todayUtc) / 86400000);
  }

  function status(item) {
    const days = dayDistance(item.expires);
    if (days === null) return "no-date";
    if (days < 0) return "expired";
    if (days <= soonWindowDays) return "soon";
    return "fresh";
  }

  function dateLabel(item) {
    const days = dayDistance(item.expires);
    if (days === null) return "No best-before date";
    if (days < 0) return `Past date by ${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"}`;
    if (days === 0) return "Best-before date is today";
    return `Best before ${new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(`${item.expires}T00:00:00`))}`;
  }

  function makeButton(label, className, action, id) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.className = className;
    button.dataset.action = action;
    button.dataset.id = id;
    return button;
  }

  function render() {
    list.replaceChildren();
    const query = search.value.trim().toLocaleLowerCase();
    const selectedStatus = filter.value;
    const visible = items.filter((item) => {
      const textMatch = `${item.name} ${item.category}`.toLocaleLowerCase().includes(query);
      return textMatch && (selectedStatus === "all" || status(item) === selectedStatus);
    }).sort((a, b) => (a.expires || "9999").localeCompare(b.expires || "9999") || a.name.localeCompare(b.name));

    for (const item of visible) {
      const row = document.createElement("li");
      row.className = "item-card";
      const details = document.createElement("div");
      const title = document.createElement("div");
      title.className = "item-title";
      title.textContent = item.name;
      const badge = document.createElement("span");
      const currentStatus = status(item);
      badge.className = `badge ${currentStatus}`;
      badge.textContent = currentStatus === "soon" ? "Use soon" : currentStatus === "expired" ? "Past date" : currentStatus === "fresh" ? "In date" : "No date";
      title.append(badge);
      const meta = document.createElement("div");
      meta.className = "item-meta";
      meta.textContent = `${item.quantity} ${item.unit} · ${item.category} · ${dateLabel(item)}`;
      details.append(title, meta);
      const actions = document.createElement("div");
      actions.className = "item-buttons";
      actions.append(makeButton("Use one", "", "use", item.id), makeButton("Remove", "remove", "remove", item.id));
      row.append(details, actions);
      list.append(row);
    }

    document.querySelector("#empty-state").hidden = items.length > 0;
    document.querySelector("#result-count").textContent = visible.length === items.length
      ? `${items.length} item${items.length === 1 ? "" : "s"}`
      : `${visible.length} of ${items.length} items`;
    document.querySelector("#total-count").textContent = String(items.length);
    document.querySelector("#soon-count").textContent = String(items.filter((item) => status(item) === "soon").length);
    document.querySelector("#expired-count").textContent = String(items.filter((item) => status(item) === "expired").length);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const quantity = Number(data.get("quantity"));
    if (!name || !Number.isFinite(quantity) || quantity <= 0) {
      announce("Enter an item name and a quantity greater than zero.", true);
      return;
    }
    const item = {
      id: crypto.randomUUID(), name, quantity,
      unit: String(data.get("unit") || "item").trim() || "item",
      category: String(data.get("category") || "Other"),
      expires: String(data.get("expires") || ""),
      createdAt: new Date().toISOString(),
    };
    if (persist([...items, item])) {
      form.reset();
      document.querySelector("#quantity").value = "1";
      document.querySelector("#unit").value = "item";
      announce(`${name} added to your shelf.`);
      render();
      document.querySelector("#name").focus();
    }
  });

  list.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const item = items.find((entry) => entry.id === button.dataset.id);
    if (!item) return;
    let nextItems;
    if (button.dataset.action === "use") {
      const nextQuantity = Math.max(0, Math.round((item.quantity - 1) * 100) / 100);
      nextItems = nextQuantity === 0 ? items.filter((entry) => entry.id !== item.id) : items.map((entry) => entry.id === item.id ? { ...entry, quantity: nextQuantity } : entry);
      announce(nextQuantity === 0 ? `${item.name} is used up.` : `Used one ${item.name}. ${nextQuantity} left.`);
    } else {
      nextItems = items.filter((entry) => entry.id !== item.id);
      announce(`${item.name} removed.`);
    }
    if (persist(nextItems)) render();
  });

  search.addEventListener("input", render);
  filter.addEventListener("change", render);

  document.querySelector("#export-button").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), items }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "shelfsense-inventory.json";
    link.click();
    URL.revokeObjectURL(url);
    announce("Inventory exported.");
  });

  document.querySelector("#import-file").addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const payload = JSON.parse(await file.text());
      const imported = Array.isArray(payload) ? payload : payload.items;
      if (!Array.isArray(imported) || imported.some((item) => !isItem(item))) throw new Error("File format not recognized.");
      const seen = new Set(items.map((item) => item.id));
      const fresh = [];
      for (const item of imported) {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          fresh.push(item);
        }
      }
      if (persist([...items, ...fresh])) {
        render();
        announce(`Imported ${fresh.length} new item${fresh.length === 1 ? "" : "s"}. Existing items were kept.`);
      }
    } catch (error) {
      announce(error instanceof SyntaxError ? "That file is not valid JSON." : error.message, true);
    } finally {
      event.target.value = "";
    }
  });

  document.querySelector("#clear-button").addEventListener("click", () => {
    if (!items.length) return announce("There is no inventory to clear.");
    if (!window.confirm("Remove every item saved in this browser? This cannot be undone.")) return;
    if (persist([])) {
      render();
      announce("All local inventory data was cleared.");
    }
  });

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("./sw.js").catch(() => announce("Offline caching is unavailable in this browser session."));
  }
  render();
})();
