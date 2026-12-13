For GitHub and Vercel deployment see [DEPLOY.md](DEPLOY.md).

# Forma Ultra • MERN full stack

## VS Code mein run karein

Node.js 22 ya 24 install karein. ZIP extract karein. VS Code mein Forma folder kholein jahan frontend aur backend dono folders hain. Root terminal mein ye commands ek ek karke run karein.

    npm ci
    npm run dev

Windows par Run-Forma.bat bhi use kar sakte hain. Frontend http://127.0.0.1:5173 aur backend http://127.0.0.1:4000/health par khulta hai. Terminal band na karein. Server rokne ke liye Ctrl+C.

Local demo account studio@example.com / FormaDemo123 admin ke liye hai. Customer ke liye Sign in → Create account. Demo sirf local testing ke liye hai. Fake details use karein. Is mode mein database backend/demo-data.json hai. Purana local data chahiye to pehli launch se pehle backup ki copy backend folder mein rakhein. Demo restart ke baad sign in dobara karein.

## Alag terminals mein chalayen

Root par npm ci sirf ek baar chalayein. Agar npm run dev pehle se chal raha hai to use stop karein. Phir dono terminals Forma root mein kholein.

- Terminal 1 — npm run backend (Express local demo)
- Terminal 2 — npm run frontend (React Vite)

## MongoDB mode

1. MongoDB Atlas ya local replica set use karein. Checkout transactions ke liye replica set required hai. Atlas mein apna IP aur database user configure karein.
2. backend/.env.example ki copy backend/.env banayein. MONGO_URI mein database name ke saath connection string, ADMIN_EMAIL aur ADMIN_PASSWORD (10+ characters) set karein. JWT_SECRET ke liye neeche wali command ka output paste karein.

       node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"

3. Root se npm run api aur doosre terminal mein npm run frontend chalayein. npm run dev aur npm run backend demo commands hain. Unhein MongoDB mode mein use na karein.
4. http://127.0.0.1:4000/health par storage mongodb verify karein. First startup seeds products and a new configured admin. Existing users are not promoted. Back up existing databases first. Demo JSON does not automatically migrate.
5. Production-style local test ke liye npm run build phir npm start chalayein. Express frontend/dist aur API same port 4000 par serve karta hai. Separate static hosting ke liye /api requests backend par reverse proxy karein. Development mein Vite ye kaam karta hai. Custom API port ke liye frontend/.env.example copy karke frontend/.env mein FORMA_API_TARGET set karein.

## Project map

- frontend/src — React pages, account, cart, planner, support, notifications, CSS
- frontend/public — product photos and room collections
- frontend/catalog.js — public display rules and image choices
- backend/server.js and services.js — Express API, authentication, validation, access controls
- backend/mongo.js — Mongoose persistence and transactions
- backend/catalog.js and extension.js — authoritative prices, products and checkout rules
- backend/test.js — run npm test from root while a fresh local demo runs. Tests create orders and accounts. Never run against production.
- Architecture.md — routes and data model. Frontend paths there are relative to frontend, server paths relative to backend.

Sample photographs are credited in photos.txt and photo-sources.txt. Replace with owned or licensed images before commercial use. Payments are cash on delivery. No external email or automatic refund processing.
