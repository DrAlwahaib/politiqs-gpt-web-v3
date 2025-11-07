# PolitIQs GPT Web v3

منصة التحليل السياسي المتقدمة مدعومة بالذكاء الاصطناعي.

## المميزات الرئيسية

- **التحليل السياسي الشامل**: جمع 120-150 مصدر من 7 لغات مختلفة
- **تحليل الأحداث**: استخراج الكيانات والسلوكيات والعوامل المؤثرة
- **المؤشرات**: تتبع المؤشرات السياسية والاقتصادية
- **مستودع الأحداث**: قاعدة بيانات شاملة للأحداث السياسية
- **نظام الاشتراكات**: 4 خطط اشتراك مختلفة
- **لوحة إدارة متقدمة**: إدارة المستخدمين والبيانات ومفاتيح API

## التقنيات المستخدمة

### Frontend
- React 19
- TypeScript
- Vite
- TailwindCSS
- shadcn/ui
- tRPC Client
- React Router

### Backend
- Node.js
- Express
- TypeScript
- tRPC Server
- Drizzle ORM
- MySQL

### External APIs
- OpenAI GPT-4
- Brave Search API
- GDELT API
- Wikipedia API

## التثبيت والإعداد

### المتطلبات
- Node.js 18+
- MySQL 8+
- pnpm

### خطوات التثبيت

1. استنساخ المشروع:
\`\`\`bash
git clone <repository-url>
cd politiqs-gpt-web-v3
\`\`\`

2. تثبيت الحزم:
\`\`\`bash
pnpm install
\`\`\`

3. إعداد قاعدة البيانات:
\`\`\`bash
# إنشاء قاعدة بيانات MySQL
mysql -u root -p
CREATE DATABASE politiqs_gpt_v3;
exit;

# تشغيل migrations
pnpm db:push
\`\`\`

4. إعداد متغيرات البيئة:
\`\`\`bash
cp .env.example .env
# قم بتحرير .env وإضافة المفاتيح المطلوبة
\`\`\`

5. تشغيل المشروع:

**Development:**
\`\`\`bash
# Terminal 1: Backend
pnpm dev:server

# Terminal 2: Frontend
pnpm dev:client
\`\`\`

**Production:**
\`\`\`bash
pnpm build
pnpm start
\`\`\`

## البنية الهيكلية

\`\`\`
politiqs-gpt-web-v3/
├── client/                 # Frontend (React)
│   ├── src/
│   │   ├── pages/         # صفحات التطبيق
│   │   ├── components/    # مكونات React
│   │   ├── hooks/         # React Hooks
│   │   └── lib/           # مكتبات مساعدة
│   └── public/            # ملفات ثابتة
├── server/                # Backend (Express + tRPC)
│   ├── routers/          # tRPC routers
│   ├── services/         # خدمات الأعمال
│   ├── _core/            # وحدات أساسية
│   └── index.ts          # نقطة البداية
├── drizzle/              # Database schema
├── shared/               # أنواع ومتغيرات مشتركة
└── package.json
\`\`\`

## الأوامر المتاحة

\`\`\`bash
pnpm dev:client          # تشغيل Frontend في وضع التطوير
pnpm dev:server          # تشغيل Backend في وضع التطوير
pnpm build               # بناء المشروع للإنتاج
pnpm start               # تشغيل الخادم في وضع الإنتاج
pnpm db:push             # تطبيق schema على قاعدة البيانات
pnpm db:studio           # فتح Drizzle Studio
\`\`\`

## الترخيص

جميع الحقوق محفوظة © 2024 PolitIQs GPT
