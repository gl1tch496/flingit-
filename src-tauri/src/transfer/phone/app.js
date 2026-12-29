const list = document.querySelector("#files");
const summary = document.querySelector("#summary");
const queue = [];
const counts = { total: 0, sent: 0, failed: 0 };
/** The computer accepts up to four uploads at once. */
const SENDERS = 3;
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

/** Names keep their own direction, so a Latin one still starts at its first letter. */
function fileName(name) {
  const node = element("span", "name", name);
  node.dir = "auto";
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
  const state = element("span", "state", text.waiting);
  const progress = element("progress", "");
  progress.max = 1;
  progress.value = 0;
  row.append(formatPlate(file.name), fileName(file.name), state, progress);
  list.append(row);
  queue.push({ file, row, state, progress });
  counts.total += 1;
}

/** Sends a few files at once, because small ones mostly wait for answers. */
async function sendAll() {
  if (sending) return showSummary();
  sending = true;
  showSummary();
  await Promise.all(Array.from({ length: SENDERS }, sendNext));
  sending = false;
  // Files can be added just as the last one ends.
  if (queue.length > 0) return sendAll();
  showSummary();
}

async function sendNext() {
  let item;
  while ((item = queue.shift())) {
    try {
      item.state.textContent = await send(item);
      counts.sent += 1;
    } catch (error) {
      item.state.textContent = error.message;
      item.row.classList.add("failed");
      counts.failed += 1;
    }
    item.progress.remove();
    showSummary();
  }
}

/** The day in the phone's own time zone, such as 2026-12-29. */
function localDay(milliseconds) {
  const date = new Date(milliseconds);
  const pad = (number) => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Sends the file itself, so its bytes are never changed. */
function send({ file, state, progress }) {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    const query = new URLSearchParams({
      name: file.name,
      modified: file.lastModified,
      day: localDay(file.lastModified),
    });
    request.open("POST", `files?${query}`);
    request.setRequestHeader("Content-Type", "application/octet-stream");
    request.upload.onprogress = (event) => {
      const part = event.total ? event.loaded / event.total : 0;
      progress.value = part;
      state.textContent = part < 1 ? `${Math.floor(part * 100)}%` : text.saving;
    };
    request.onload = () => {
      if (request.status === 201) return resolve(text.sent);
      if (request.status === 200) return resolve(text.alreadyThere);
      const code = request.status === 410 ? "closed" : request.responseText;
      reject(new Error(text.errors[code] ?? text.errors.unknown));
    };
    request.onerror = () => reject(new Error(text.errors.unreachable));
    request.send(file);
  });
}

function showSummary() {
  const { total, sent, failed } = counts;
  summary.textContent = sending
    ? text.progress(sent + failed, total)
    : text.result(sent, total, failed);
}

const REFRESH_MS = 2000;
const sharedSection = document.querySelector("#shared");
const sharedList = document.querySelector("#shared-files");
const sharedRows = new Map();

/** Shows the files that were chosen on the computer. */
function showShared(files) {
  const ids = new Set(files.map((file) => file.id));
  for (const [id, row] of sharedRows) {
    if (ids.has(id)) continue;
    row.remove();
    sharedRows.delete(id);
  }

  for (const { id, name } of files) {
    if (sharedRows.has(id)) continue;
    const open = element("a", "", text.open);
    open.href = `shared/${id}`;
    open.target = "_blank";
    open.ariaLabel = `${text.open} ${name}`;
    const save = element("a", "", text.save);
    save.href = `shared/${id}?save=1`;
    save.download = name;
    save.ariaLabel = `${text.save} ${name}`;

    const row = element("li", "");
    row.append(formatPlate(name), fileName(name), open, save);
    sharedList.append(row);
    sharedRows.set(id, row);
  }
  sharedSection.hidden = files.length === 0;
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

/** An iPhone or iPad that asks for desktop pages calls itself a Mac, and Android calls itself Linux. */
function ownPlatform() {
  const agent = navigator.userAgent;
  const hasTouch = navigator.maxTouchPoints > 1;
  if (/iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && hasTouch)) return "ios";
  if (/Android/.test(agent) || (/Linux/.test(agent) && hasTouch)) return "android";
  return null;
}

const platform = ownPlatform();
// Only the name shown on the computer depends on this.
if (platform) fetch(`hello?platform=${platform}`, { method: "POST" }).catch(() => {});
