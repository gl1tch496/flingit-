/** Every text of the phone page. index.html has the English ones too. */
const texts = {
  en: {
    title: "Linked to your computer",
    intro: "Files move straight over your Wi\u2011Fi, without passing through the internet.",
    fromComputer: "From your computer",
    keepHint: "To keep one in your photo library, open it, then touch and hold it or use Share.",
    toComputer: "To your computer",
    choose: "Choose photos or videos",
    browse: "Browse files",
    open: "Open",
    save: "Save",
    waiting: "Waiting",
    saving: "Saving",
    sent: "Sent",
    alreadyThere: "Already there",
    progress: (done, total) => `${done} of ${total} done. Keep this page open and the screen on.`,
    result: (sent, total, failed) =>
      `${sent} of ${total} sent${failed ? `, ${failed} not sent` : ""}.`,
    errors: {
      unsupported: "This is not a supported photo or video",
      noSpace: "The computer does not have enough free space",
      notSaved: "The computer could not save it",
      interrupted: "The upload was interrupted",
      tooMany: "Too many files at once",
      closed: "The link is closed. Scan a new code",
      unreachable: "The computer cannot be reached",
      unknown: "Not sent",
    },
  },
  ar: {
    title: "متصل بالكمبيوتر",
    intro: "تنتقل الملفات مباشرة عبر شبكة Wi\u2011Fi دون المرور بالإنترنت.",
    fromComputer: "من الكمبيوتر",
    keepHint: "لحفظ ملف في مكتبة الصور، افتحه ثم اضغط عليه مطولًا أو استخدم زر المشاركة.",
    toComputer: "إلى الكمبيوتر",
    choose: "اختيار صور أو فيديوهات",
    browse: "تصفح الملفات",
    open: "فتح",
    save: "حفظ",
    waiting: "في الانتظار",
    saving: "جارٍ الحفظ",
    sent: "تم الإرسال",
    alreadyThere: "موجود مسبقًا",
    progress: (done, total) => `اكتمل ${done} من ${total}. أبقِ هذه الصفحة مفتوحة والشاشة مضاءة.`,
    result: (sent, total, failed) =>
      `تم إرسال ${sent} من ${total}${failed ? `، ولم يُرسل ${failed}` : ""}.`,
    errors: {
      unsupported: "هذا النوع من الملفات غير مدعوم",
      noSpace: "لا توجد مساحة كافية على الكمبيوتر",
      notSaved: "تعذّر على الكمبيوتر حفظ الملف",
      interrupted: "انقطع الإرسال",
      tooMany: "ملفات كثيرة في وقت واحد",
      closed: "الرابط مغلق. امسح رمزًا جديدًا",
      unreachable: "تعذّر الوصول إلى الكمبيوتر",
      unknown: "لم يُرسل",
    },
  },
};

const text = texts[document.documentElement.lang] ?? texts.en;

for (const node of document.querySelectorAll("[data-text]")) {
  node.textContent = text[node.dataset.text];
}
