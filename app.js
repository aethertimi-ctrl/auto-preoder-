"use strict";

/* ------------------------------------------------------------------
   Publish settings
   Change DEALER_EMAIL to the atelier inbox before you deploy.
   The buyer and this address both receive the order ID.
------------------------------------------------------------------ */
const DEALER_NAME = "Halcyon Atelier";
const DEALER_EMAIL = "orders@halcyon.example";
const STORAGE_KEY = "halcyon.preorders.v1";

const PAINTS = {
  Graphite: "#3a3f44",
  Chalk: "#e6e0d4",
  "Racing green": "#1c3d34",
  Copper: "#b5683d",
  Ink: "#1b1d21",
  Sand: "#c6ae86",
  Signal: "#b8432f",
  Pearl: "#f4f1ea",
  "Night blue": "#24344a"
};

const WINDOWS = ["First available", "Spring 2027", "Summer 2027", "Autumn 2027"];

const CARS = [
  {
    id: "s1",
    name: "S1",
    line: "Grand tourer",
    kind: "tourer",
    blurb: "A low, long-roof tourer for the roads you already drive. First cars leave in the spring build.",
    price: 128000,
    deposit: 5000,
    range: "412 mi",
    power: "510 hp",
    seats: "2+2",
    slots: "12 of 30 open",
    paints: ["Graphite", "Chalk", "Racing green", "Copper"],
    interiors: ["Stone leather", "Black wool", "Tan hide"]
  },
  {
    id: "arc",
    name: "Arc",
    line: "City coupe",
    kind: "coupe",
    blurb: "Shorter, lighter, and easier to place in a city garage. The summer allocation is the largest of the four.",
    price: 74500,
    deposit: 2500,
    range: "286 mi",
    power: "320 hp",
    seats: "2",
    slots: "20 of 50 open",
    paints: ["Pearl", "Signal", "Ink", "Sand"],
    interiors: ["Black leather", "Mist cloth"]
  },
  {
    id: "field",
    name: "Field",
    line: "Adventure wagon",
    kind: "wagon",
    blurb: "A taller roof and a flat load floor, for people who leave town on Fridays and come back dusty.",
    price: 89000,
    deposit: 3000,
    range: "340 mi",
    power: "380 hp",
    seats: "5",
    slots: "9 of 24 open",
    paints: ["Racing green", "Sand", "Graphite", "Chalk"],
    interiors: ["Olive cloth", "Black leather", "Sand leather"]
  },
  {
    id: "nocturne",
    name: "Nocturne",
    line: "Flagship sedan",
    kind: "sedan",
    blurb: "The quiet one. A long cabin, a small build, and the highest deposit because so few are made.",
    price: 186000,
    deposit: 8000,
    range: "390 mi",
    power: "620 hp",
    seats: "4",
    slots: "4 of 12 open",
    paints: ["Ink", "Night blue", "Graphite", "Copper"],
    interiors: ["Black leather", "Ivory leather", "Walnut and wool"]
  }
];

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

const whenFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short"
});

function h(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value == null || value === false) continue;
    if (key === "class") node.className = value;
    else if (key === "dataset") Object.assign(node.dataset, value);
    else if (key.startsWith("on") && typeof value === "function") {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (key === "checked" || key === "selected") node[key] = Boolean(value);
    else node.setAttribute(key, value === true ? "" : String(value));
  }
  for (const kid of kids) {
    if (kid == null) continue;
    if (Array.isArray(kid)) {
      for (const item of kid) {
        if (item != null) node.append(item instanceof Node ? item : document.createTextNode(String(item)));
      }
    } else node.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  return node;
}

function clip(value, max) {
  const text = String(value ?? "").trim().replace(/\s+/g, " ");
  return text.length > max ? text.slice(0, max) : text;
}

function formatMoney(amount) {
  const value = Number(amount);
  return Number.isFinite(value) ? money.format(value) : "—";
}

function formatWhen(iso) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "—" : whenFormat.format(date);
}

function isSampleInbox(email) {
  return /@(example\.com|halcyon\.example)$/i.test(email) || email.endsWith(".example");
}

function paintHex(name) {
  return PAINTS[name] || "#3a3f44";
}

function isLight(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = n >> 16;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return (r * 299 + g * 587 + b * 114) / 1000 > 168;
}

function carMarkup(kind, paintName) {
  const hex = paintHex(paintName);
  const glass = isLight(hex) ? "#1a1814" : "#d9d3c8";
  const bodies = {
    tourer: {
      body: "M28 102 L52 102 L78 70 L118 50 L196 44 L250 58 L300 78 L332 88 L332 112 L28 112 Z",
      glass: "M96 70 L150 52 L230 50 L262 72 L150 78 Z",
      wheels: [[96, 112], [276, 112]]
    },
    coupe: {
      body: "M54 104 L86 104 L108 68 L156 48 L214 46 L258 74 L312 90 L312 116 L54 116 Z",
      glass: "M124 68 L176 52 L230 56 L248 78 L160 82 Z",
      wheels: [[112, 116], [262, 116]]
    },
    wagon: {
      body: "M24 108 L50 108 L62 58 L214 52 L230 78 L326 90 L330 118 L24 118 Z",
      glass: "M74 64 L160 56 L206 56 L218 82 L78 86 Z",
      wheels: [[92, 118], [278, 118]]
    },
    sedan: {
      body: "M22 104 L48 104 L74 62 L132 46 L196 44 L232 66 L286 76 L340 90 L340 114 L22 114 Z",
      glass: "M92 66 L150 50 L214 50 L240 72 L132 76 Z",
      wheels: [[96, 114], [286, 114]]
    }
  };
  const shape = bodies[kind] || bodies.tourer;
  const wheels = shape.wheels
    .map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="16" fill="#1a1814"/><circle cx="${cx}" cy="${cy}" r="5" fill="${isLight(hex) ? "#e6e0d4" : "#cfc6b8"}"/>`)
    .join("");
  return `<svg viewBox="0 0 360 150" aria-hidden="true">
    <path d="${shape.body}" fill="${hex}" stroke="#1a1814" stroke-width="2" stroke-linejoin="round"/>
    <path d="${shape.glass}" fill="${glass}"/>
    ${wheels}
  </svg>`;
}

function mountSvg(markup) {
  const holder = document.createElement("div");
  holder.innerHTML = markup.trim();
  return holder.firstElementChild;
}

function loadOrders() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter((item) => item && typeof item.id === "string") : [];
  } catch {
    return [];
  }
}

function remember(order) {
  const next = loadOrders().filter((item) => item.id !== order.id);
  next.unshift(order);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next.slice(0, 40)));
  } catch {
    /* Private mode can block storage. The record link still works. */
  }
}

function salt(length) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return [...bytes].map((byte) => alphabet[byte % alphabet.length]).join("");
}

function makeOrderId() {
  const now = new Date();
  const stamp = `${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const taken = new Set(loadOrders().map((order) => order.id));
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const id = `HC-${stamp}-${salt(4)}`;
    if (!taken.has(id)) return id;
  }
  return `HC-${stamp}-${salt(4)}`;
}

function encodeOrder(order) {
  const bytes = new TextEncoder().encode(JSON.stringify(order));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function decodeOrder(token) {
  if (!/^[A-Za-z0-9_-]{8,4000}$/.test(token)) return null;
  try {
    const pad = token.length % 4 === 0 ? "" : "=".repeat(4 - (token.length % 4));
    const binary = atob(token.replace(/-/g, "+").replace(/_/g, "/") + pad);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const order = JSON.parse(new TextDecoder().decode(bytes));
    if (!order || typeof order.id !== "string" || !/^HC-\d{6}-[A-Z0-9]{4}$/.test(order.id)) return null;
    if (!order.buyer || !order.dealer || !order.car || !order.spec) return null;
    return order;
  } catch {
    return null;
  }
}

function recordUrl(order) {
  const url = new URL(location.href);
  url.hash = `order/${encodeOrder(order)}`;
  return url.toString();
}

function receiptText(order) {
  return [
    `Halcyon preorder ${order.id}`,
    "",
    "This order ID is shared by both parties.",
    `Buyer: ${order.buyer.name} <${order.buyer.email}>`,
    `Atelier: ${order.dealer.name} <${order.dealer.email}>`,
    "",
    `Car: ${order.car.name} (${order.car.line})`,
    `Paint: ${order.spec.paint}`,
    `Interior: ${order.spec.interior}`,
    `Delivery window: ${order.spec.window}`,
    `City: ${order.buyer.city}`,
    `Phone: ${order.buyer.phone}`,
    `Listed price: ${formatMoney(order.price)}`,
    `Deposit to arrange: ${formatMoney(order.deposit)}`,
    `Placed: ${formatWhen(order.placedAt)}`,
    order.notes ? `Notes: ${order.notes}` : "",
    "",
    "Nothing was charged on the website."
  ].join("\n");
}

function mailtoBoth(order) {
  const subject = `Halcyon preorder ${order.id}`;
  const body = receiptText(order);
  const query = `cc=${encodeURIComponent(order.dealer.email)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return `mailto:${encodeURIComponent(order.buyer.email)}?${query}`;
}

let toastTimer = 0;
function toast(message) {
  const node = document.getElementById("toast");
  node.textContent = message;
  node.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    node.hidden = true;
  }, 2400);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-999px";
    document.body.append(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
  toast("Copied");
}

function renderCars() {
  const grid = document.getElementById("model-grid");
  grid.replaceChildren(...CARS.map((car) => {
    const stage = h("div", { class: "card-stage" });
    stage.append(mountSvg(carMarkup(car.kind, car.paints[0])));
    return h("article", { class: "card" },
      stage,
      h("div", { class: "card-body" },
        h("p", { class: "kicker" }, `${car.line} · ${car.slots}`),
        h("h3", {}, car.name),
        h("p", { class: "blurb" }, car.blurb),
        h("dl", { class: "specs" },
          specStat("Range", car.range),
          specStat("Power", car.power),
          specStat("Seats", car.seats)
        ),
        h("div", { class: "card-foot" },
          h("div", {},
            h("span", { class: "price" }, formatMoney(car.price)),
            h("span", { class: "deposit" }, `${formatMoney(car.deposit)} deposit`)
          ),
          h("button", { class: "btn", type: "button", "data-reserve": car.id }, "Preorder")
        )
      )
    );
  }));
}

function specStat(label, value) {
  return h("div", {}, h("dt", {}, label), h("dd", {}, value));
}

function renderReserve(car) {
  const root = document.getElementById("reserve-root");
  const form = h("form", { id: "reserve-form", dataset: { car: car.id }, novalidate: "true" });
  const paintChoices = choiceGroup("Paint", "paint", car.paints, car.paints[0], true);
  const interiorChoices = choiceGroup("Interior", "interior", car.interiors, car.interiors[0], false);
  const windowField = h("label", { class: "field wide" },
    h("span", { class: "field-label" }, "Delivery window"),
    buildSelect(WINDOWS, WINDOWS[0]),
    h("span", { class: "field-error" })
  );

  form.append(
    h("p", { class: "kicker" }, "Preorder"),
    h("h2", {}, `Reserve the ${car.name}.`),
    h("p", { class: "lede" }, "Tell us who is ordering. When you place it, one order ID is written for you and for the atelier."),
    h("p", { class: "choice-label" }, "Paint"),
    paintChoices,
    h("p", { class: "choice-label" }, "Interior"),
    interiorChoices,
    h("div", { class: "fields" },
      textField("name", "Full name", "text", "name", "Ada Lovelace"),
      textField("email", "Email", "email", "email", "ada@example.com"),
      textField("phone", "Phone", "tel", "tel", "+1 415 555 0130"),
      textField("city", "Delivery city", "text", "address-level2", "Lisbon"),
      windowField,
      h("label", { class: "field wide" },
        h("span", { class: "field-label" }, "Notes for the atelier"),
        h("textarea", { name: "notes", maxlength: "240" }),
        h("span", { class: "field-error" })
      ),
      h("div", { class: "agree-block" },
        h("label", { class: "agree" },
          h("input", { type: "checkbox", name: "agree" }),
          h("span", {}, "I understand this asks for a build slot. The deposit is arranged with the atelier after the order ID is confirmed, and nothing is charged on this page.")
        ),
        h("span", { class: "field-error" })
      )
    ),
    h("button", { class: "btn", type: "submit" }, "Place preorder")
  );

  const summary = h("aside", { class: "summary" },
    h("p", { class: "kicker" }, car.line),
    h("div", { id: "summary-art" }),
    h("div", { id: "summary-mount" }),
    h("p", { class: "due" }, "Nothing is charged on this page. The deposit is what the atelier will ask you to arrange against this order ID.")
  );

  root.replaceChildren(h("div", { class: "reserve-layout" }, h("div", { class: "panel" }, form), summary));
  refreshSummary(car, form);

  form.addEventListener("change", () => refreshSummary(car, form));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validateReserve(form)) return;
    placeOrder(car, form);
  });
  const nameInput = form.elements.name;
  if (nameInput) nameInput.focus();
}

function textField(name, label, type, autocomplete, placeholder) {
  return h("label", { class: "field" },
    h("span", { class: "field-label" }, label),
    h("input", { name, type, autocomplete, placeholder, required: "true" }),
    h("span", { class: "field-error" })
  );
}

function buildSelect(options, selected) {
  const select = h("select", { name: "window" });
  for (const option of options) {
    select.append(h("option", { value: option, selected: option === selected }, option));
  }
  return select;
}

function choiceGroup(label, name, values, selected, swatch) {
  return h("div", { class: swatch ? "swatches" : "pills", role: "radiogroup", "aria-label": label },
    values.map((value, index) => {
      const input = h("input", {
        type: "radio",
        name,
        value,
        checked: value === selected || (selected == null && index === 0)
      });
      const face = swatch
        ? h("span", {}, h("i", { style: `background:${paintHex(value)}` }), value)
        : h("span", {}, value);
      return h("label", { class: swatch ? "swatch" : "pill" }, input, face);
    })
  );
}

function readSpec(form, car) {
  const data = new FormData(form);
  return {
    paint: String(data.get("paint") || car.paints[0]),
    interior: String(data.get("interior") || car.interiors[0]),
    window: String(data.get("window") || WINDOWS[0])
  };
}

function refreshSummary(car, form) {
  const spec = readSpec(form, car);
  const art = document.getElementById("summary-art");
  const mount = document.getElementById("summary-mount");
  art.replaceChildren(mountSvg(carMarkup(car.kind, spec.paint)));
  mount.replaceChildren(
    h("h3", {}, car.name),
    h("dl", { class: "summary-list" },
      line("Paint", spec.paint),
      line("Interior", spec.interior),
      line("Window", spec.window),
      line("Price", formatMoney(car.price)),
      line("Deposit", formatMoney(car.deposit))
    )
  );
}

function line(label, value) {
  return h("div", {}, h("dt", {}, label), h("dd", {}, value));
}

function setFieldError(input, message) {
  const box = input.closest(".field, .agree-block");
  if (!box) return;
  box.classList.toggle("invalid", Boolean(message));
  const slot = box.querySelector(".field-error");
  if (slot) slot.textContent = message || "";
}

function validateReserve(form) {
  let firstBad = null;
  const rules = [
    [form.elements.name, (value) => value.trim().length >= 2, "Enter the buyer’s full name."],
    [form.elements.email, (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()), "Enter an email so the buyer copy has somewhere to go."],
    [form.elements.phone, (value) => value.replace(/\D/g, "").length >= 7, "Enter a phone number."],
    [form.elements.city, (value) => value.trim().length >= 2, "Enter a delivery city."]
  ];
  for (const [input, check, message] of rules) {
    const failed = !check(input.value);
    setFieldError(input, failed ? message : "");
    if (failed && !firstBad) firstBad = input;
  }
  const agree = form.elements.agree;
  const agreeFailed = !agree.checked;
  setFieldError(agree, agreeFailed ? "Confirm that the deposit is not charged on this page." : "");
  if (agreeFailed && !firstBad) firstBad = agree;
  if (firstBad) firstBad.focus();
  return !firstBad;
}

function placeOrder(car, form) {
  const data = new FormData(form);
  const spec = readSpec(form, car);
  const order = {
    id: makeOrderId(),
    placedAt: new Date().toISOString(),
    status: "Received",
    buyer: {
      name: clip(data.get("name"), 80),
      email: clip(data.get("email"), 120),
      phone: clip(data.get("phone"), 40),
      city: clip(data.get("city"), 80)
    },
    dealer: { name: DEALER_NAME, email: DEALER_EMAIL },
    car: { id: car.id, name: car.name, line: car.line, kind: car.kind },
    spec,
    price: car.price,
    deposit: car.deposit,
    notes: clip(data.get("notes"), 240)
  };
  remember(order);
  const next = `#order/${encodeOrder(order)}`;
  if (location.hash === next) openRecord(next.slice("#order/".length));
  else location.hash = next;
}

function renderConfirmation(order) {
  const root = document.getElementById("confirmation-root");
  const url = recordUrl(order);
  const sheet = h("div", { class: "ticket-sheet panel" },
    h("p", { class: "kicker" }, "Order received"),
    h("div", { class: "id-row" },
      h("div", {},
        h("p", { class: "field-label" }, "Shared order ID"),
        h("p", { class: "order-id" }, order.id)
      ),
      h("button", {
        class: "btn secondary",
        type: "button",
        onclick: () => copyText(order.id)
      }, "Copy order ID")
    ),
    h("p", { class: "lede" }, `The same number is on ${order.buyer.name}’s copy and on the ${order.dealer.name} copy.`),
    isSampleInbox(order.dealer.email)
      ? h("p", { class: "banner" }, `Email still uses the sample atelier inbox (${order.dealer.email}). Change DEALER_EMAIL in app.js before you publish. The order ID and the private link work either way.`)
      : null,
    h("div", { class: "pair" }, partyTicket(order, "Buyer copy", order.buyer.name, order.buyer.email), partyTicket(order, "Atelier copy", order.dealer.name, order.dealer.email)),
    h("div", { class: "actions no-print" },
      h("a", { class: "btn", href: mailtoBoth(order) }, "Email both parties"),
      h("button", { class: "btn secondary", type: "button", onclick: () => copyText(receiptText(order)) }, "Copy both copies"),
      h("button", { class: "btn secondary", type: "button", onclick: () => copyText(url) }, "Copy private link"),
      h("button", { class: "btn secondary", type: "button", onclick: () => window.print() }, "Print")
    ),
    h("label", { class: "link-box no-print" },
      h("span", { class: "field-label" }, "Private link for the other party"),
      h("input", { readonly: "true", value: url })
    ),
    h("p", { class: "form-note no-print" }, "Email both parties opens a message to the buyer, with the atelier on copy. If mail does not open, send the order ID or the private link yourself. Whoever opens the link sees this same record."),
    h("p", { class: "desk-back no-print" },
      h("a", { class: "text-link", href: "#models" }, "Preorder another car"),
      " · ",
      h("a", { class: "text-link", href: "#desk" }, "Open the atelier desk")
    )
  );
  root.replaceChildren(sheet);
  document.title = `${order.id} · Halcyon preorder`;
  const live = document.getElementById("live");
  live.textContent = `Order ${order.id} is ready for ${order.buyer.name} and ${order.dealer.name}.`;
}

function partyTicket(order, role, name, email) {
  return h("article", { class: "ticket" },
    h("p", { class: "party" }, role),
    h("h3", {}, name),
    h("p", {}, email),
    h("p", { class: "mini-id" }, order.id),
    h("dl", { class: "meta" },
      line("Status", order.status || "Received"),
      line("Car", `${order.car.name} · ${order.car.line}`),
      line("Spec", `${order.spec.paint} · ${order.spec.interior}`),
      line("Window", order.spec.window),
      line("City", order.buyer.city),
      line("Phone", order.buyer.phone),
      line("Price", formatMoney(order.price)),
      line("Deposit", formatMoney(order.deposit)),
      line("Placed", formatWhen(order.placedAt))
    ),
    order.notes ? h("p", { class: "form-note" }, order.notes) : null
  );
}

function renderBroken() {
  document.getElementById("confirmation-root").replaceChildren(
    h("div", { class: "panel" },
      h("p", { class: "kicker" }, "Record"),
      h("h2", {}, "This link does not contain an order."),
      h("p", { class: "lede" }, "Ask the other party to send the order ID or a fresh private link."),
      h("p", { class: "desk-back" }, h("a", { class: "text-link", href: "#lookup" }, "Look up an order ID"))
    )
  );
  document.title = "Halcyon — Car preorder";
}

function openRecord(token) {
  const order = decodeOrder(token);
  if (!order) {
    renderBroken();
    return;
  }
  remember(order);
  renderConfirmation(order);
  document.getElementById("confirmation").scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderDesk() {
  const list = document.getElementById("desk-list");
  const orders = loadOrders();
  document.title = "Atelier desk · Halcyon";
  if (!orders.length) {
    list.replaceChildren(h("p", { class: "empty" }, "No orders on this browser yet. Place a preorder, or open a private record link, and it will show up here with the shared order ID."));
    return;
  }
  list.replaceChildren(h("div", { class: "desk-list" }, orders.map((order) => (
    h("article", { class: "desk-item" },
      h("div", {},
        h("strong", {}, order.id),
        h("p", {}, `${order.car?.name || "Car"} · ${order.spec?.paint || ""}`)
      ),
      h("div", {},
        h("p", {}, order.buyer?.name || "Buyer"),
        h("p", {}, formatWhen(order.placedAt))
      ),
      h("button", {
        class: "btn small",
        type: "button",
        onclick: () => { location.hash = `order/${encodeOrder(order)}`; }
      }, "Open record")
    )
  ))));
  document.getElementById("desk").scrollIntoView({ behavior: "smooth", block: "start" });
}

function currentRoute() {
  const raw = decodeURIComponent((location.hash || "").replace(/^#/, ""));
  if (raw.startsWith("order/")) return { name: "order", token: raw.slice("order/".length) };
  if (raw.startsWith("reserve/")) return { name: "reserve", id: raw.slice("reserve/".length) };
  if (raw === "desk") return { name: "desk" };
  if (raw === "lookup") return { name: "lookup" };
  return { name: "home" };
}

function renderRoute() {
  const route = currentRoute();
  document.body.classList.toggle("record-mode", route.name === "order");
  document.body.classList.toggle("desk-mode", route.name === "desk");
  document.getElementById("reserve").hidden = route.name !== "reserve";
  document.getElementById("confirmation").hidden = route.name !== "order";
  document.getElementById("desk").hidden = route.name !== "desk";

  if (route.name !== "order" && route.name !== "desk") {
    document.title = "Halcyon — Car preorder";
  }
  if (route.name === "reserve") {
    const car = CARS.find((item) => item.id === route.id);
    if (!car) {
      document.getElementById("reserve").hidden = true;
      return;
    }
    const existing = document.getElementById("reserve-form");
    if (!existing || existing.dataset.car !== car.id) renderReserve(car);
    document.getElementById("reserve").scrollIntoView({ behavior: "smooth", block: "start" });
  } else if (route.name === "order") {
    openRecord(route.token);
  } else if (route.name === "desk") {
    renderDesk();
  } else if (route.name === "lookup") {
    document.getElementById("lookup").scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function bind() {
  document.body.addEventListener("click", (event) => {
    const button = event.target.closest("[data-reserve]");
    if (!button) return;
    const next = `#reserve/${button.dataset.reserve}`;
    if (location.hash === next) renderRoute();
    else location.hash = next;
  });

  document.getElementById("lookup-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const typed = event.target.orderId.value.trim().toUpperCase();
    const message = document.getElementById("lookup-msg");
    const order = loadOrders().find((item) => item.id === typed);
    if (!order) {
      message.textContent = "No order with that ID is saved on this browser. Open the private link if the other party sent you one.";
      return;
    }
    message.textContent = "";
    location.hash = `order/${encodeOrder(order)}`;
  });

  window.addEventListener("hashchange", renderRoute);
}

bind();
renderCars();
renderRoute();
