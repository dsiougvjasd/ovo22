# راه‌اندازی ovo روی Vercel و Supabase

## ۱) ساخت دیتابیس در Supabase
1. وارد پنل Supabase شوید و یک پروژه جدید بسازید.
2. از بخش **SQL Editor** فایل `supabase/schema.sql` را اجرا کنید تا همه جدول‌ها و سیاست‌های امنیتی RLS ساخته شوند.
3. از بخش **Project Settings → API** مقادیر زیر را بردارید:
   - `Project URL`
   - `anon public key`

## ۲) استقرار روی Vercel
1. مخزن پروژه را در GitHub قرار دهید و در **Vercel** ایمپورت کنید.
2. Vercel به‌صورت خودکار تنظیمات `vercel.json` و دستور `npm run build` را می‌شناسد.
3. در بخش **Environment Variables** این دو متغیر را اضافه کنید:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. دکمه **Deploy** را بزنید.

> در صورت نبودن متغیرهای Supabase، اپلیکیشن همچنان به‌صورت کامل و محلی در حافظه مرورگر (`localStorage`) کار می‌کند.
