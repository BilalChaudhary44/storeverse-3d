# StoreVerse 3D — Chalane ka asaan tareeqa (Roman Urdu guide)

Ye project do hisso mein hai: **server** (backend + database) aur **client**
(website). Dono chalane zaroori hain, warna products load nahi honge aur
error nazar aayega. Neeche walay steps bilkul isi order mein karo.

## Step 1 — Database (free)

1. mongodb.com/cloud/atlas par free account banao (card nahi lagega).
2. Free **M0** cluster banao.
3. Database Access mein aik user banao (username + password yaad rakho).
4. Network Access mein **Allow access from anywhere** select karo.
5. Connect → Drivers → connection string copy karo. Ye is tarah ki hogi:
   `mongodb+srv://username:password@cluster.mongodb.net/storeverse`

## Step 2 — Server ki setting

1. `server` folder mein `.env.example` file ko copy kar ke naam `.env` rakho.
2. `.env` kholo aur ye do cheezein bharo:
   - `MONGODB_URI=` ke aagay Step 1 wali connection string (password sahi likho)
   - `JWT_SECRET=` ke aagay koi lambi random line, masalan `my-storeverse-secret-2026-xyz`

## Step 3 — Install + data + chalao

Project ke main folder mein terminal kholo aur ye commands chalao:

```bash
npm run setup     # server + client dono ki libraries install
npm run seed      # 24 products + demo accounts database mein daalta hai
```

Phir **do alag terminals** mein:

```bash
# Terminal 1 — backend
npm run dev:server

# Terminal 2 — website
npm run dev:client
```

Browser mein **http://localhost:5173** kholo. Bas, store chal raha hai.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@storeverse.demo | set via SEED_ADMIN_PASSWORD in server/.env |
| Customer | customer@storeverse.demo | Customer@123 |

## Aam errors aur un ka hal

- **Products load nahi ho rahay / "server is waking up"** — backend nahi chal
  raha. Terminal 1 mein `npm run dev:server` chalao aur "API running on port
  5000" wala message dekho.
- **Server start hotay hi band ho jata hai** — `server/.env` mein
  `MONGODB_URI` ghalat hai ya password mein special character hai. Atlas se
  string dobara copy karo, password bilkul sahi likho.
- **"Port already in use"** — wohi cheez pehle se chal rahi hai. Purani
  terminal band kar ke dobara chalao.
- **Login nahi ho raha** — pehle `npm run seed` chalaya tha? Seed ke baghair
  demo accounts nahi bantay.

Deployment (Atlas + Render + Vercel, sab free) ke steps README.md mein hain.
