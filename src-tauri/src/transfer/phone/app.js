const list = document.querySelector("#photos");
const summary = document.querySelector("#summary");
const queue = [];
const counts = { total: 0, sent: 0, failed: 0 };
let sending = false;

for (const input of document.querySelectorAll('input[type="file"]')) {
  input.addEventListener("change", () => {
    for (const file of input.files) add(file);
    input.value = "";
    void sendAll();
  });
}

function element(tag, className, text = "") {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function formatPlate(name) {
  const format = name.includes(".") ? name.split(".").pop().slice(0, 4).toUpperCase() : "";
  const plate = element("span", "format", format);
  plate.ariaHidden = "true";
  return plate;
}

function add(file) {
  const row = element("li", "");
  const state = element("span", "state", "Waiting");
  const progress = element("progress", "");
  progress.max = 1;
  progress.value = 0;
  row.append(formatPlate(file.name), element("span", "name", file.name), state, progress);
  list.append(row);
  queue.push({ file, row, state, progress });
  counts.total += 1;
}

/** Sends one photo at a time, so a slow network is never flooded. */
async function sendAll() {
  if (sending) return;
  sending = true;
  let item;
  while ((item = queue.shift())) {
    showSummary();
    try {
      await send(item);
      item.state.textContent = "Sent";
      counts.sent += 1;
    } catch (error) {
      item.state.textContent = error.message;
      item.row.classList.add("failed");
      counts.failed += 1;
    }
    item.progress.remove();
  }
  sending = false;
  showSummary();
}

/** Sends the file itself, so its bytes are never changed. */
function send({ file, state, progress }) {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", `photos?name=${encodeURIComponent(file.name)}`);
    request.setRequestHeader("Content-Type", "application/octet-stream");
    request.upload.onprogress = (event) => {
      const part = event.total ? event.loaded / event.total : 0;
      progress.value = part;
      state.textContent = part < 1 ? `${Math.floor(part * 100)}%` : "Saving";
    };
    request.onload = () => {
      if (request.status === 201) return resolve();
      if (request.status === 410) return reject(new Error("The link is closed. Scan a new code"));
      reject(new Error(request.responseText || "Not sent"));
    };
    request.onerror = () => reject(new Error("The computer cannot be reached"));
    request.send(file);
  });
}

function showSummary() {
  const { total, sent, failed } = counts;
  const failedText = failed ? `, ${failed} not sent` : "";
  summary.textContent = sending
    ? `Sending ${sent + failed + 1} of ${total}. Keep this page open.`
    : `${sent} of ${total} sent${failedText}.`;
}

const REFRESH_MS = 2000;
const sharedSection = document.querySelector("#shared");
const sharedList = document.querySelector("#shared-photos");
const sharedRows = new Map();

/** Shows the photos that were chosen on the computer. */
function showShared(photos) {
  const ids = new Set(photos.map((photo) => photo.id));
  for (const [id, row] of sharedRows) {
    if (ids.has(id)) continue;
    row.remove();
    sharedRows.delete(id);
  }

  for (const { id, name } of photos) {
    if (sharedRows.has(id)) continue;
    const open = element("a", "", "Open");
    open.href = `shared/${id}`;
    open.target = "_blank";
    open.ariaLabel = `Open ${name}`;
    const save = element("a", "", "Save");
    save.href = `shared/${id}?save=1`;
    save.download = name;
    save.ariaLabel = `Save ${name}`;

    const row = element("li", "");
    row.append(formatPlate(name), element("span", "name", name), open, save);
    sharedList.append(row);
    sharedRows.set(id, row);
  }
  sharedSection.hidden = photos.length === 0;
}

async function refreshShared() {
  if (!document.hidden) {
    try {
      const response = await fetch("shared");
      showShared(response.ok ? await response.json() : []);
      if (response.status === 410) return;
    } catch {
      // The computer may be asleep or the link closed. The next try will tell.
    }
  }
  setTimeout(refreshShared, REFRESH_MS);
}

void refreshShared();
