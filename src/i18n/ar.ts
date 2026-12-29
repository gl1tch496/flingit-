import type { Messages } from "./en";

const rules = new Intl.PluralRules("ar");

/** Arabic counts one, two, a few and many things in different ways. */
function files(count: number): string {
  switch (rules.select(count)) {
    case "one":
      return "ملف واحد";
    case "two":
      return "ملفان";
    case "few":
      return `${count} ملفات`;
    case "many":
      return `${count} ملفًا`;
    default:
      return `${count} ملف`;
  }
}

export const ar: Messages = {
  nav: {
    label: "القائمة الرئيسية",
    receive: "استقبال",
    send: "إرسال",
    history: "السجل",
    devices: "الأجهزة",
    settings: "الإعدادات",
    collapse: "طيّ القائمة",
    collapseLabel: "طيّ القائمة الجانبية",
    expandLabel: "توسيع القائمة الجانبية",
  },
  common: {
    openFolder: "فتح المجلد",
    stop: "إيقاف",
    desktopOnly: "افتح تطبيق Flingit على الكمبيوتر لاستخدام هذه الميزة.",
  },
  link: {
    waiting: "في انتظار هاتف",
    linked: (names) => `متصل: ${names.join("، ")}`,
    otherDevice: "جهاز آخر",
    stepWifi: "صِل هاتفك بشبكة Wi-Fi نفسها المتصل بها هذا الكمبيوتر.",
    stepScan: "امسح الرمز بكاميرا هاتفك، سواء كان iPhone أو Android.",
    firewall: "إذا لم تفتح الصفحة، فاسمح لتطبيق Flingit في جدار الحماية.",
    qrLabel: "رمز QR يفتح صفحة Flingit على هاتفك",
  },
  receive: {
    description: "انقل الصور والفيديوهات من هاتفك إلى هذا الكمبيوتر.",
    emptyTitle: "جاهز لاستقبال ملفاتك",
    emptyText: "اعرض الرمز وامسحه بهاتفك iPhone أو Android، ثم أرسل الصور والفيديوهات عبر Wi-Fi.",
    showCode: "عرض رمز QR",
    lastStep: "افتح الرابط واختر الصور والفيديوهات.",
    receiving: "جارٍ استقبال الملفات",
    received: (count) => `تم استقبال ${count === 2 ? "ملفين" : files(count)}`,
    progress: (received, total, speed) => `${received} من ${total}، ${speed} في الثانية`,
  },
  send: {
    description: "انقل الصور والفيديوهات من هذا الكمبيوتر إلى هاتفك.",
    emptyTitle: "أرسل ملفات إلى هاتفك",
    emptyText: "اختر الصور والفيديوهات، ثم امسح الرمز بهاتفك iPhone أو Android لفتحها عليه.",
    choose: "اختيار ملفات",
    add: "إضافة ملفات",
    remove: (name) => `إزالة ${name}`,
    lastStep: "افتح الرابط واحفظ ملفاتك.",
    opened: (count, total) => `فُتح ${count} من ${total} على الهاتف`,
    ready: "جاهز",
    openedOnPhone: "فُتح على الهاتف",
    skipped: (count) =>
      `تم تخطي ${count === 2 ? "ملفين" : files(count)}. يرسل Flingit الصور (HEIC وJPEG وPNG وWebP وDNG) والفيديوهات (MP4 وMOV و3GP وWebM وMKV).`,
    dialogTitle: "اختر الصور والفيديوهات لإرسالها",
    dialogFilter: "صور وفيديوهات",
  },
  history: {
    description: "الصور والفيديوهات في مجلد الحفظ.",
    emptyTitle: "لم تستقبل شيئًا بعد",
    emptyText: "ستظهر هنا الصور والفيديوهات التي تستقبلها.",
  },
  devices: {
    description: "الهواتف التي فتحت الرابط الحالي.",
    emptyTitle: "لا توجد هواتف متصلة",
    emptyText: "اعرض رمز QR من صفحة الاستقبال أو الإرسال، ثم امسحه بهاتف iPhone أو Android.",
  },
  settings: {
    description: "تُحفظ التغييرات فورًا.",
    general: "عام",
    language: "اللغة",
    languageText: "تتغير لغة الصفحة على هاتفك أيضًا.",
    receivedFiles: "الملفات المستقبَلة",
    saveTo: "مكان الحفظ",
    change: "تغيير",
    reset: "استعادة",
    dialogTitle: "اختر مكان حفظ الملفات",
    organize: "الترتيب في مجلدات",
    organizeText: "ينشئ مجلدًا لكل يوم أو لكل نوع من الهواتف.",
    organizeOff: "بدون",
    organizeDay: "حسب اليوم",
    organizePhone: "حسب الهاتف",
    skip: "تخطي الملفات الموجودة لديك",
    skipText: "يقارن كل بايت بالملفات التي تحمل الاسم نفسه، فلا يضيع شيء.",
    keepDate: "الاحتفاظ بالتاريخ الأصلي",
    keepDateText: "يستخدم التاريخ الذي يرسله هاتفك، فتُرتَّب الملفات حسب وقت إنشائها.",
    link: "الرابط",
    close: "الإغلاق عند عدم الاستخدام",
    closeText: "ينهي رمز QR المنسي، ولا يقطع أي نقل جارٍ.",
    minutes: (count) => (count === 60 ? "ساعة" : `${count} ${count > 10 ? "دقيقة" : "دقائق"}`),
    never: "أبدًا",
  },
  errors: {
    runtime: "تعذّر تشغيل Flingit.",
    noNetwork: "هذا الكمبيوتر غير متصل بشبكة. صِله بشبكة Wi-Fi نفسها المتصل بها هاتفك.",
    server: "تعذّر فتح الرابط.",
    folder: "تعذّر استخدام مجلد الحفظ.",
    settings: "تعذّر حفظ الإعدادات.",
    random: "تعذّر إنشاء رابط آمن.",
    qrCode: "تعذّر إنشاء رمز QR.",
    unknown: "حدث خطأ ما.",
  },
};
