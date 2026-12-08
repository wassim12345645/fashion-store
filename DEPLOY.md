# 🚀 نشر متجر البسني على الإنترنت (Go Live)

الموقع جاهز للنشر: `npm run build` ناجح، و`output: 'standalone'` مفعّل، وDockerfile جاهز.

---

## الطريقة السهلة — Vercel (مجاني، 5 دقائق)

### 1) ارفع المشروع على GitHub
```bash
git init
git add .
git commit -m "Elbasni store"
git branch -M main
git remote add origin https://github.com/USERNAME/fashion-store.git
git push -u origin main
```

### 2) أنشئ قاعدة بيانات سحابية (Postgres)
- ادخل [supabase.com](https://supabase.com) ← مشروع جديد ← انسخ **Connection string** (URI)
- أو [neon.tech](https://neon.tech) — مجاني أيضاً

### 3) انشر على Vercel
1. ادخل [vercel.com](https://vercel.com) ← **Add New → Project** ← اختر ريبو GitHub
2. **Framework: Next.js** (تلقائي) ← **Deploy**
3. قبل النشر ضيف Environment Variables (من `.env.example`):
   - `DATABASE_URL` = رابط القاعدة السحابية
   - `DIRECT_URL` = نفس الرابط
   - `NEXTAUTH_URL` = `https://YOUR-PROJECT.vercel.app` (وأبدّله بالدومين بعدين)
   - `NEXTAUTH_SECRET` = سلسلة عشوائية طويلة: `openssl rand -base64 32`
   - `ADMIN_CODE=16`، `SELLER_CODE=24` (أو قيمك)
   - `WHATSAPP_BUSINESS_NUMBER=+213793538952`
4. **Deploy** ← موقعك يولي حي على `https://YOUR-PROJECT.vercel.app`

### 4) دومين خاص (اختياري)
- اشترِ نطاق مثلاً `elbasni.dz` (عند أي مسجّل)
- فVercel: **Settings → Domains** ← ضيف الدومين ← حدّث DNS عند المسجّل
- بدّل `NEXTAUTH_URL` للدومين الجديد

---

## الطريقة الثانية — VPS + Docker (تحكم كامل)

عندك سيرفر (Hetzner / Hostinger بـ ~5$/شهر):

```bash
# على السيرفر
git clone https://github.com/USERNAME/fashion-store.git
cd fashion-store
cp .env.example .env   # عمّر القيم الحقيقية
docker build -t elbasni .
docker run -d --name elbasni --restart unless-stopped --env-file .env -p 3000:3000 elbasni
```

ثم اربط دومينك + HTTPS عبر **Caddy** أو **Nginx + Certbot**.

---

## ملاحظات مهمة

- **البيانات الحالية** (المنتجات والصور) مدمجة فالكود (`src/data/mockProducts.ts` + `public/images/photos/`) — الموقع يخدم حتى بلا قاعدة بيانات.
- **تسجيل الدخول الإداري/البائع** مبني على أكواد البيئة (`ADMIN_CODE=16`، `SELLER_CODE=24`) — يخدم مباشرة بعد النشر.
- **قاعدة البيانات** مطلوبة فقط لحسابات الزبائن والطلبات الحقيقية — بعد نشرها شغّل:
  ```bash
  npx prisma7 db push
  ```
- **الواتساب** مربوط برقمك `+213793538952` — كل طلب WhatsApp يوصلك كشات جاهزة.
- **تحقق قبل النشر:** `node scripts/check-deploy.mjs`
