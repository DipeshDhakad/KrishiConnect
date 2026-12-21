# KrishiConnect (100% Organic MERN Marketplace + Real-Time Socket.IO)
Direct farmer-to-buyer bidding marketplace exclusively for **100% certified organic produce**. Architecture: Routes/Controllers -> Services -> MongoDB (Mongoose), JWT + role-based security (Organic Farmer, Buyer/Restaurant, Admin), with **Real-Time WebSocket/Socket.IO updates**.

## Run
1. MongoDB running locally (default: `mongodb://127.0.0.1:27017/agridirect`)
2. `cd server && npm install && npm run dev`   (API :5000 with Socket.IO)
3. `cd client && npm install && npm run dev`   (UI :5173)

## Real-Time Updates
KrishiConnect includes live bi-directional real-time updates powered by **Socket.IO** (with SSE fallback):
- **Bids**: When a buyer places a bid, the highest bid and bidder update across all active marketplace cards without reloading.
- **Products**: Crop additions, bid acceptance, and expirations update in real-time.
- **Orders**: Status changes (Confirmed -> Shipped -> Delivered) sync immediately across buyer and farmer order tables.

## 100% Organic Produce Guarantee
Every item listed on KrishiConnect is exclusively organic:
- Listing validation strictly enforces that crop names must contain **"Organic"** (e.g., `Organic Sharbati Wheat`, `Organic Farm-Fresh Vine Tomatoes`).
- API-level and UI validation disallow non-organic listings.

## Seed Dummy Data
To reset and re-populate the MongoDB database with rich organic demo data for all roles and sections:
```bash
cd server
npm run seed
```

## Demo Accounts (Password for all: `password123`)
You can use the 1-click **Quick Demo Login** buttons on the login screen or log in manually:

| Role | Name | Email | Details |
|---|---|---|---|
| **Farmer** | Ramesh Patel | `ramesh@farm.com` | Has 4 organic crop listings (Organic Wheat, Organic Tomatoes, Organic Onions, Organic Mangoes) + 2 orders received |
| **Farmer** | Suresh Kumar | `suresh@farm.com` | Has Organic Basmati Paddy, Organic Potatoes, Organic Soybeans listings + 1 order |
| **Farmer** | Anita Sharma | `anita@farm.com` | Has Organic Kashmiri Apples, Organic Capsicum, Organic Cardamom listings |
| **Buyer / Restaurant** | Rahul Khanna (Taj Dining) | `rahul@tajdining.com` | Has 7 active bids across crops + 2 won orders (Delivered & Shipped) |
| **Buyer** | Priya Verma (Green Oasis) | `priya@greenoasis.in` | Has 5 active bids + 1 won order (Confirmed) |
| **Buyer** | Amit Roy (FreshBite) | `amit@freshbite.com` | Has active bids on Organic Wheat, Organic Apples, Organic Soybeans |
| **Buyer (Disabled)** | Kavita Joshi | `kavita@royalspices.com` | Disabled user for testing Admin toggle |
| **Admin** | Vikram Singh | `admin@krishiconnect.com` | Access to Admin Panel, platform stats, user management & all orders |

## Flow
Farmer lists organic crop (base price, end date) -> Restaurant bids (must beat highest) -> Farmer accepts bid, or lot auto-closes at end date -> Order created -> Farmer updates status.
