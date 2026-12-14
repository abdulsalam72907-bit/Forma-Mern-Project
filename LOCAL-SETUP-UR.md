# FORMA — مقامی سیٹ اپ (اردو)

## 1) انسٹال
پروجیکٹ کے root فولڈر میں PowerShell کھولیں اور چلائیں:

```powershell
npm install
```

## 2) آسان Demo mode (MongoDB کے بغیر)
صرف یہ command چلائیں:

```powershell
npm run dev
```

Frontend: http://127.0.0.1:5173  |  Demo API: http://127.0.0.1:4000/health
یہ mode مقامی `backend/demo-data.json` میں demo data محفوظ کرتا ہے؛ یہ Atlas database نہیں ہے۔

## 3) MongoDB Atlas کے ساتھ اصل local mode
1. `backend/.env.example` کی copy بنا کر اسی فولڈر میں `.env` نام دیں۔
2. `MONGO_URI` میں Atlas connection string ڈالیں۔ Database path `/forma` رکھیں۔ Username/password کو اپنے Database Access user کے مطابق رکھیں۔ اگر password میں `@`, `#`, `/`, `:` جیسے special characters ہوں تو URL-encode کریں۔
3. `JWT_SECRET` کو کم از کم 32 characters کا random secret بنائیں۔
4. `ADMIN_EMAIL` اور `ADMIN_PASSWORD` میں اپنا admin login رکھیں؛ password کم از کم 16 characters اور unique ہو۔
5. Atlas Network Access میں اپنے موجودہ IP کو allow کریں۔
6. root فولڈر میں یہ command چلائیں:

```powershell
npm run dev:atlas
```

Frontend: http://127.0.0.1:5173  |  API: http://127.0.0.1:4000/health  |  Products: http://127.0.0.1:4000/api/products

`/health` پر `storage: "mongodb"` آنا چاہیے۔ Products API پر product list یا `[]` آنا چاہیے۔ اگر `MongoServerError: bad auth` آئے تو Atlas Database Access میں موجود username/password کو connection string سے حرف بہ حرف match کریں۔

## اہم
- `npm run dev` اور `npm run dev:atlas` ایک ساتھ نہ چلائیں؛ دونوں port 4000 استعمال کرتے ہیں۔
- `npm run api` صرف backend چلاتا ہے؛ اس کے ساتھ الگ terminal میں `npm run frontend` چلائیں۔
- Frontend کا Vite proxy `frontend/.env` میں `FORMA_API_TARGET=http://127.0.0.1:4000` استعمال کرتا ہے۔
- اصل `.env` files GitHub پر commit نہ کریں۔

## Vercel
اس repository میں موجود `vercel.json` ایک ہی Vercel project کے لیے تیار ہے: Root Directory `./`، Build Command `npm run build`، Output Directory `frontend/dist`۔ `MONGO_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` کو Vercel Project Environment Variables میں server-side variables کے طور پر شامل کریں؛ `VITE_` prefix نہ لگائیں۔ پھر redeploy کریں۔ `/health` اور `/api/products` سے deployment verify کریں۔
