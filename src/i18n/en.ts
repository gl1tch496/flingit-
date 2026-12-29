const files = (count: number) => `${count} ${count === 1 ? "file" : "files"}`;

/** Every text of the app. `ar.ts` must have the same keys. */
export const en = {
  nav: {
    label: "Main",
    receive: "Receive",
    send: "Send",
    history: "History",
    devices: "Devices",
    settings: "Settings",
    collapse: "Collapse",
    collapseLabel: "Collapse sidebar",
    expandLabel: "Expand sidebar",
  },
  common: {
    openFolder: "Open folder",
    stop: "Stop",
    desktopOnly: "Open the Flingit desktop app to use this.",
  },
  link: {
    waiting: "Waiting for a phone",
    linked: (names: string[]) => `${names.join(" and ")} linked`,
    otherDevice: "Other device",
    stepWifi: "Connect your phone to the same Wi-Fi as this computer.",
    stepScan: "Scan the code with the camera on your iPhone or Android phone.",
    firewall: "If the page does not open, allow Flingit in your firewall.",
    qrLabel: "QR code that opens the Flingit page on your phone",
  },
  receive: {
    description: "Bring photos and videos from your phone to this computer.",
    emptyTitle: "Ready for your files",
    emptyText:
      "Show a code, scan it with your iPhone or Android phone, and send photos and videos over your Wi-Fi.",
    showCode: "Show QR code",
    lastStep: "Open the link and choose your photos and videos.",
    receiving: "Receiving files",
    received: (count: number) => `${files(count)} received`,
    progress: (received: string, total: string, speed: string) =>
      `${received} of ${total}, ${speed}/s`,
  },
  send: {
    description: "Bring photos and videos from this computer to your phone.",
    emptyTitle: "Send files to your phone",
    emptyText:
      "Choose photos and videos, then scan the code with your iPhone or Android phone to open them there.",
    choose: "Choose files",
    add: "Add files",
    remove: (name: string) => `Remove ${name}`,
    lastStep: "Open the link and save your files.",
    opened: (count: number, total: number) => `${count} of ${total} opened on phone`,
    ready: "ready",
    openedOnPhone: "opened on phone",
    skipped: (count: number) =>
      `${files(count)} skipped. Flingit sends photos (HEIC, JPEG, PNG, WebP, DNG) and videos (MP4, MOV, 3GP, WebM, MKV).`,
    dialogTitle: "Choose photos and videos to send",
    dialogFilter: "Photos and videos",
  },
  history: {
    description: "Photos and videos in your save folder.",
    emptyTitle: "Nothing received yet",
    emptyText: "Photos and videos you receive will be listed here.",
  },
  devices: {
    description: "Phones that opened your current link.",
    emptyTitle: "No phones connected",
    emptyText: "Show a QR code from Receive or Send, then scan it with an iPhone or Android phone.",
  },
  settings: {
    description: "Changes are saved right away.",
    general: "General",
    language: "Language",
    languageText: "Also changes the page on your phone.",
    receivedFiles: "Received files",
    saveTo: "Save to",
    change: "Change",
    reset: "Reset",
    dialogTitle: "Choose where to save files",
    organize: "Sort into folders",
    organizeText: "Makes a folder for each day or each kind of phone.",
    organizeOff: "Off",
    organizeDay: "By day",
    organizePhone: "By phone",
    skip: "Skip files you already have",
    skipText: "Compares every byte with files of the same name, so nothing is lost.",
    keepDate: "Keep the original date",
    keepDateText: "Uses the date your phone gives, so files sort by when they were made.",
    link: "Link",
    close: "Close when unused",
    closeText: "Ends a forgotten QR code. Running transfers are never cut.",
    minutes: (count: number) => (count === 60 ? "1 hour" : `${count} min`),
    never: "Never",
  },
  /** The keys match `AppError::code` in Rust. */
  errors: {
    runtime: "Flingit could not run.",
    noNetwork: "This computer is not on a network. Connect it to the same Wi-Fi as your phone.",
    server: "The link could not be opened.",
    folder: "The save folder could not be used.",
    settings: "The settings could not be saved.",
    random: "A secure link could not be created.",
    qrCode: "The QR code could not be created.",
    unknown: "Something went wrong.",
  },
};

export type Messages = typeof en;
