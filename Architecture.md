# Forma Atelier • Technical walkthrough

## Request lifecycle

React uses hash routes so the browser can reload a product or receipt without special rewrite rules. The same Express process serves the production build and JSON endpoints. In development Vite proxies API requests. Product and order IDs are allocated by the server.

The client keeps the session token in sessionStorage. The bag and wishlist are device-local and shared across users of the same browser profile. A design board belongs to a signed-in user. Express verifies the token, then reads the user from storage before checking the administrator role.

## Collections

| Model | Relationships | Purpose |
| --- | --- | --- |
| User | One per unique email | bcrypt password hash and administrator role |
| Product | Referenced by board pieces and order lines | Price in whole rupees, stock, description, local photo ID, visibility |
| Order | Many per user | Embedded purchase-time names, prices and quantities, address, discount, fee and status |
| Board | One per owner | Title and up to 25 pieces with percentage coordinates |
| Request | Many per owner | Room, budget, customer note and editable studio reply |

## Routes

| Method and path | Access | Result |
| --- | --- | --- |
| POST /api/auth/register | Public | Create a customer |
| POST /api/auth/login | Public | Issue an eight-hour token |
| GET /api/products | Public | Visible catalog |
| GET /api/inventory | Admin | Include hidden products |
| PUT /api/products/new | Admin | Create a catalog item |
| PUT /api/products/:id | Admin | Update item or hide it |
| GET /api/orders | Account | Own orders, or all for admins |
| POST /api/orders | Account | Reserve inventory and save COD order |
| PATCH /api/orders/:id | Admin | Advance one stage |
| GET, PUT /api/board | Account | Retrieve or replace own composition |
| GET /api/consultations | Account | Own briefs, or all for admins |
| POST /api/consultations | Account | Submit a design brief |
| PATCH /api/consultations/:id | Admin | Write the studio reply |

## Checkout example

A Rs. 32,500 chair with STUDIO10 saves Rs. 3,250. Delivery costs Rs. 1,500, giving a cash amount of Rs. 30,750. The server derives every amount from the stored product price. The client price is a check for stale data. It cannot override the price.

MongoDB mode uses a transaction on a replica set. Each stock update checks visibility, current price and sufficient quantity. A failure rolls back all earlier stock changes. The local adapter edits a cloned list and replaces it when the order saves. Local mode is for one process and sample data.

A status change requires a match on the previous stage. The sequence is Placed → Confirmed → Shipped → Delivered. Sales on the overview include delivered orders only, including delivery fees. This is a fulfillment metric, not a payment reconciliation report.

## Manual checks

1. Open a private window, register a second shopper, and verify the first shopper's board and purchases are absent.
2. Update a product price in the admin window while the shopper has it in the bag. Submit the stale order and verify rejection. Reload and check the new price.
3. Save a design board, refresh and check piece positions. Hide one selected product from inventory and check that the unavailable piece can be removed.
4. Try a short password, an empty address and an invalid coupon. Confirm that no discounted order is created.
5. Print the order receipt. Navigation and page controls are hidden by print CSS.

## Expanded catalog and feedback

The 24 original products and 120 additions are combined in catalog.js. Each added product has a seedKey that stays fixed when an administrator edits the record. Startup upserts missing additions without changing existing stock. The gallery uses the primary numeric image ID and an optional second file ending in b. To add new image choices update the catalog and photo-source credits.

GET /api/reviews/:id returns public ratings, first names, comments and dates. PUT /api/reviews/:id requires a valid login and a delivered order line matching the product. The MongoDB compound index on owner and product allows one editable review per buyer. The local adapter implements the same ownership rule.

The browser stores up to four comparison IDs and eight recent product IDs. Catalog pagination and filters run client-side. Reports summarize delivered units and current inventory value by category, with low stock defined as five units or fewer. The CSV excludes customer details.

## Studio and aftercare

The React components in src/studio.jsx use the existing product API for configurable room sets and a rule-based style quiz. A planner draft is tab-local. Saved copies are stored against the authenticated user in RoomPlan. Plans contain product IDs and a budget. Prices are recalculated when opening a plan, and missing items are flagged. The design board remains a separate freeform collage.

services.js defines the account and support endpoints. MongoDB uses RoomPlan and Ticket models. demo.js implements the same interface locally for development.

| Method | Route | Authorization |
|---|---|---|
| GET, POST | /api/plans | Signed-in user, own plans |
| DELETE | /api/plans/:id | Owner only |
| GET | /api/support | Own tickets, or all for staff |
| POST | /api/support | Order owner, with delivery check for returns or exchanges |
| PATCH | /api/support/:id | Owner may reply, staff may reply and set status |

Messages are appended by the server. A customer follow-up reopens a resolved thread. Sales views use existing administrator order data and filter by order creation date. No financial settlement is performed.
