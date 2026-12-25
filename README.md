# StoreVerse 3D — Virtual Supermarket

I built StoreVerse 3D, a full-stack virtual supermarket with an interactive 3D store experience, a catalogue of 210 products with real photos, cart and checkout, order management, reviews, and an admin panel.

## Features
- Interactive 3D storefront built with Three.js
- Product catalogue with categories, search and product pages
- Cart, checkout with cash on delivery, and order tracking
- User accounts with JWT authentication and bcrypt password hashing
- Admin panel for products and orders
- Embedded catalogue fallback so the store works even when the backend is offline
- Designed to run entirely on free tiers

## Tech Stack
- Frontend: React, Vite, Tailwind CSS, Three.js (React Three Fiber), Framer Motion
- Backend: Node.js, Express, MongoDB (Mongoose)
- Auth: JWT and bcrypt

## Setup
```bash
npm run setup
# copy server/.env.example to server/.env and fill in your own values
npm run seed
npm run dev:server   # terminal 1
npm run dev:client   # terminal 2
```

## Author
Bilal Ahmad — BS Software Engineering, COMSATS University Islamabad, Sahiwal Campus.
