<div dir="rtl">

<p align="center">
  <img src="docs/images/ar/hero.webp" alt="Flingit. انقل الصور والفيديوهات بين هاتفك والكمبيوتر بجودتها الأصلية. يعرض الكمبيوتر المحمول رمز QR والملفات الواصلة، وبجانبه هاتف يعرض الصفحة المتصلة." width="100%">
</p>

<h1 align="center">Flingit</h1>

<p align="center">
  تطبيق مفتوح المصدر للكمبيوتر، ينقل الصور والفيديوهات بين هاتفك والكمبيوتر.<br>
  بلا كابل ولا حساب ولا ضغط.
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-CBDBFF?style=for-the-badge&labelColor=141414" alt="الرخصة: MIT"></a>
  <img src="https://img.shields.io/badge/Phones-iPhone_%2B_Android-FDE6FA?style=for-the-badge&labelColor=141414" alt="الهواتف: iPhone وAndroid">
  <img src="https://img.shields.io/badge/Status-Early_development-FFE3D6?style=for-the-badge&labelColor=141414" alt="الحالة: تطوير مبكر">
</p>

<p align="center">
  <a href="README.md">English</a> · <b>العربية</b>
</p>

<p align="center">
  <a href="#شاهده-يعمل">شاهده يعمل</a> ·
  <a href="#المزايا">المزايا</a> ·
  <a href="#ابدأ-الآن">ابدأ الآن</a> ·
  <a href="#الإعدادات">الإعدادات</a> ·
  <a href="#المساهمة">المساهمة</a>
</p>

> **ملاحظة:** ما زال Flingit في مرحلة تطوير مبكرة، ولا يتوفر له برنامج تثبيت بعد. يجري تطويره على Windows، ويحتاج إلى مزيد من الاختبار على macOS وLinux وعلى هواتف أكثر.

## شاهده يعمل

<p align="center">
  <img src="docs/images/ar/transfer.gif" alt="صورة متحركة: يعرض الكمبيوتر رمز QR، ويمسحه الهاتف، ثم تصل ثلاثة ملفات إلى الكمبيوتر." width="100%">
</p>

<p align="center">
  <img src="docs/images/ar/step-1.webp" alt="1. اعرض الرمز. افتح «استقبال» أو «إرسال» على الكمبيوتر." width="32%">
  <img src="docs/images/ar/step-2.webp" alt="2. امسحه. استخدم كاميرا هاتف iPhone أو Android." width="32%">
  <img src="docs/images/ar/step-3.webp" alt="3. اختر ملفاتك. يبدأ النقل فورًا، ثلاثة ملفات في كل مرة." width="32%">
</p>

- **يجب أن يتصل الجهازان بشبكة Wi-Fi نفسها.** في المرة الأولى، قد يسألك جدار الحماية عن السماح لـ Flingit باستخدام الشبكة.
- **الملفات المستلمة** تُحفظ في مجلد `Flingit` داخل مجلد الصور، ما لم تختر مجلدًا آخر.
- **زر الإيقاف** ينهي الرابط نهائيًا، ويكون رمز QR التالي جديدًا دائمًا.

## المزايا

<p align="center">
  <img src="docs/images/ar/any-size.webp" alt="أي حجم. صور وفيديوهات بلا حد للحجم سوى المساحة الفارغة لديك." width="32%">
  <img src="docs/images/ar/original.webp" alt="الجودة الأصلية. يصل كل بايت كما هو، بلا ضغط ولا تحويل." width="32%">
  <img src="docs/images/ar/both-ways.webp" alt="في الاتجاهين. استقبل من هاتفك أو أرسل إليه برمز QR واحد." width="32%">
</p>

<p align="center">
  <img src="docs/images/ar/no-app.webp" alt="بلا تطبيق على الهاتف. امسح الرمز بالكاميرا، فتفتح الصفحة في المتصفح." width="32%">
  <img src="docs/images/ar/local.webp" alt="داخل شبكتك. تنتقل الملفات عبر شبكة Wi-Fi لديك، بلا حساب ولا سحابة." width="32%">
  <img src="docs/images/ar/languages.webp" alt="العربية والإنجليزية. التطبيق وصفحة الهاتف كاملان، من اليمين إلى اليسار." width="32%">
</p>

<p align="center">
  <img src="docs/images/ar/send.webp" alt="أرسل إلى هاتفك. اختر الملفات على الكمبيوتر وافتحها على الهاتف." width="49%">
  <img src="docs/images/ar/phones.webp" alt="يعمل مع iPhone وAndroid. امسح الرمز، فتفتح الصفحة في المتصفح." width="49%">
</p>

> **نصيحة:** قد يحوّل الهاتف الملف أو يضغطه قبل أن يصل إلى Flingit. يساعدك زر **تصفح الملفات** في صفحة الهاتف على إرسال النسخة الأصلية. التفاصيل في [دعم المنصات](docs/platform-support.md) (بالإنجليزية).

### العربية والإنجليزية بنقرة واحدة

<p align="center">
  <img src="docs/images/language.gif" alt="صورة متحركة: تتحول صفحة الإعدادات من الإنجليزية إلى العربية ثم تعود، وينعكس التصميم كله." width="100%">
</p>

## التقنيات المستخدمة

<table align="center">
  <tr>
    <td align="center" width="110"><a href="https://v2.tauri.app"><img src="docs/images/stack/tauri.svg" alt="" width="56"><br><b>Tauri 2</b></a></td>
    <td align="center" width="110"><a href="https://www.rust-lang.org"><img src="docs/images/stack/rust.svg" alt="" width="56"><br><b>Rust</b></a></td>
    <td align="center" width="110"><a href="https://nextjs.org"><img src="docs/images/stack/nextdotjs.svg" alt="" width="56"><br><b>Next.js</b></a></td>
    <td align="center" width="110"><a href="https://react.dev"><img src="docs/images/stack/react.svg" alt="" width="56"><br><b>React</b></a></td>
    <td align="center" width="110"><a href="https://www.typescriptlang.org"><img src="docs/images/stack/typescript.svg" alt="" width="56"><br><b>TypeScript</b></a></td>
    <td align="center" width="110"><a href="https://tailwindcss.com"><img src="docs/images/stack/tailwindcss.svg" alt="" width="56"><br><b>Tailwind CSS</b></a></td>
    <td align="center" width="110"><a href="https://pnpm.io"><img src="docs/images/stack/pnpm.svg" alt="" width="56"><br><b>pnpm</b></a></td>
  </tr>
</table>

<p align="center">
  ومعها <a href="https://github.com/tokio-rs/axum">axum</a> و<a href="https://tokio.rs">Tokio</a> للخادم المحلي، و<a href="https://motion.dev">Motion</a> للحركة، و<a href="https://iconsax.io">Iconsax</a> للأيقونات، و<a href="https://github.com/erikdkennedy/figtree">Figtree</a> للخط.
</p>

## ابدأ الآن

تحتاج إلى [Node.js](https://nodejs.org) 20.9 أو أحدث، و[pnpm](https://pnpm.io/installation) 10، و[Rust](https://rustup.rs) المستقر 1.92 أو أحدث، و[متطلبات Tauri](https://v2.tauri.app/start/prerequisites/) لنظام تشغيلك.

<div dir="ltr">

```sh
git clone https://github.com/gl1tch496/flingit-.git
cd flingit-
pnpm install
pnpm tauri dev
```

</div>

تشرح [صفحة البنية](docs/architecture.md) (بالإنجليزية) كيف تعمل الأجزاء معًا، وتجد كل الأوامر في [النسخة الإنجليزية](README.md#get-started).

## الإعدادات

| الإعداد | ما يفعله | الافتراضي |
| --- | --- | --- |
| اللغة | العربية أو الإنجليزية، للتطبيق وصفحة الهاتف | لغة نظامك |
| مكان الحفظ | المجلد الذي تصل إليه الملفات | `Pictures/Flingit` |
| الترتيب في مجلدات | مجلد لكل يوم، أو لهواتف iPhone وAndroid | بدون |
| تخطي الملفات الموجودة لديك | لا يحفظ الملف المطابق مرتين | مفعّل |
| الاحتفاظ بالتاريخ الأصلي | يستخدم التاريخ الذي يرسله الهاتف مع الملف | مفعّل |
| الإغلاق عند عدم الاستخدام | ينهي الرابط المنسي | 30 دقيقة |

اضغط <kbd>Ctrl</kbd>+<kbd>B</kbd> (أو <kbd>Cmd</kbd>+<kbd>B</kbd> على macOS) لطيّ القائمة الجانبية.

## الخصوصية والأمان

- تنتقل الملفات مباشرة من جهاز إلى آخر عبر شبكتك المحلية.
- لكل رابط رمز سري عشوائي جديد، ويُغلق الرابط غير المستخدم من تلقاء نفسه.
- الاتصال **غير مشفّر**، فاستخدم شبكة Wi-Fi تثق بها.

تجد التفاصيل وطريقة الإبلاغ عن مشكلة في [SECURITY.md](SECURITY.md) (بالإنجليزية).

## المساهمة

نرحب بالأفكار وتقارير الأخطاء وطلبات الدمج. ابدأ بقراءة [دليل المساهمة](CONTRIBUTING.md) و[قواعد السلوك](CODE_OF_CONDUCT.md) (بالإنجليزية). وأكثر ما يفيدنا نتائج التجربة على هواتف حقيقية وعلى macOS أو Linux.

## الرخصة

شيفرة Flingit متاحة بموجب [رخصة MIT](LICENSE). وللأيقونات والأعلام والخط وشعارات التقنيات رخصها الخاصة، وهي مذكورة في [النسخة الإنجليزية](README.md#license).

<p align="center"><sub>تعرض الصور والرسوم المتحركة الواجهة الحقيقية بملفات تجريبية، مع تقصير أوقات الانتظار.</sub></p>

<p align="center">
  <img src="docs/images/ar/footer.webp" alt="امسح الرمز، وانقل ملفاتك." width="100%">
</p>

</div>
