# النشر المجاني: Cloudflare Pages + Render + Supabase

هذا الإعداد ينشر الواجهة على Cloudflare Pages مجانًا، وAPI .NET على Render، وقاعدة PostgreSQL مجانية من Supabase. الخدمات المجانية مناسبة للعرض والتجارب؛ خدمة Render قد تدخل في وضع السكون بعد عدم الاستخدام، وقد تُوقف Supabase المشروع غير النشط مؤقتًا.

## 1. ارفع المشروعين إلى GitHub

تحتاج مستودعين: `Travel-Companion` للواجهة و`Travel-Companion-API` للخادم. لا ترفع ملفات `.env` أو كلمات المرور.

## 2. أنشئ قاعدة البيانات في Supabase

1. أنشئ مشروعًا جديدًا على Supabase.
2. من **Connect** انسخ رابط الاتصال المباشر (Direct connection string) بصيغة PostgreSQL.
3. استبدل كلمة المرور الموجودة في الرابط بكلمة مرور قاعدة بياناتك الفعلية، ثم احتفظ به لمتغير Render أدناه.

## 3. انشر الـ API على Render

1. في Render اختر **New → Blueprint** واربط مستودع `Travel-Companion-API`.
2. سيكتشف Render ملف `render.yaml` وينشئ خدمة `travel-companion-api`.
3. ضع القيم التالية في Environment:

| المفتاح | القيمة |
| --- | --- |
| `ConnectionStrings__TravelCompanion` | رابط PostgreSQL الذي نسخته من Supabase |
| `Cors__AllowedOrigins__0` | رابط Cloudflare Pages لاحقًا، مثل `https://travel-companion.pages.dev` |
| `Jwt__SigningKey` | قيمة طويلة وعشوائية لا تقل عن 32 حرفًا (يولّد Render قيمة تلقائية في الـBlueprint) |

4. بعد النشر، انسخ رابط Render، مثال: `https://travel-companion-api.onrender.com`.

`Database__MigrateOnStartup` و`Database__SeedReferenceDataOnStartup` موجودان في Blueprint كي يتم إنشاء الجداول وبيانات الدول/العملات عند التشغيل الأول. بعد أول نشر ناجح يمكنك جعل `Database__MigrateOnStartup=false`.

## 4. انشر الواجهة على Cloudflare Pages

1. في Cloudflare اختر **Workers & Pages → Create application → Pages → Connect to Git**.
2. اختر مستودع `Travel-Companion`.
3. الإعدادات:
   - Framework preset: `None`
   - Build command: اتركه فارغًا
   - Build output directory: `.`
4. في **Settings → Environment variables → Production** أضف:

| المفتاح | القيمة |
| --- | --- |
| `API_ORIGIN` | رابط Render من الخطوة السابقة، مثل `https://travel-companion-api.onrender.com` |

5. أعد النشر. ملف `functions/api/[[path]].js` يمرّر كل طلب `/api/*` من الواجهة إلى Render؛ لذلك لا يلزم تعديل رابط API في JavaScript.

## 5. أكمل CORS واختبر

1. انسخ رابط Pages النهائي، مثل `https://travel-companion.pages.dev`.
2. حدّث `Cors__AllowedOrigins__0` في Render بهذا الرابط بالضبط، من دون `/` في النهاية، ثم أعد نشر Render.
3. افتح رابط Pages وسجل حسابًا جديدًا وأنشئ رحلة للتأكد أن قاعدة البيانات والـAPI يعملان.

## ملاحظات أمان

- لا تضع `ConnectionStrings__TravelCompanion` أو `Jwt__SigningKey` في Git أو في Cloudflare.
- أبقِ Supabase وRender على حسابك فقط.
- Pages Function لا يكشف رابط قاعدة البيانات للمتصفح؛ المتصفح يتواصل فقط مع `/api/` على دومين Pages.
