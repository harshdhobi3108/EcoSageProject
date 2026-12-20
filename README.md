# EcoSage — Sustainable Shopping, Made Thoughtful

**Discover better products. Make conscious choices. Live more sustainably.**

EcoSage is a customer-focused sustainable e-commerce platform designed to make responsible shopping more accessible and meaningful. It brings together a curated product catalogue, sustainability information, secure online payments, personalized customer experiences, and tools that help users understand the environmental side of their purchases.

Built with **Next.js, React, TypeScript, Express.js, MongoDB, Clerk, and Razorpay**, EcoSage combines modern e-commerce functionality with a clean, nature-inspired shopping experience.

<p align="center">
  <a href="https://eco-sage.vercel.app/"><strong>Live Website</strong></a>
  &nbsp; · &nbsp;
  <a href="https://github.com/harshdhobi3108/EcoSageProject"><strong>GitHub Repository</strong></a>
</p>

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [How EcoSage Works](#how-ecosage-works)
- [Technology Stack](#technology-stack)
- [Project Architecture](#project-architecture)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Backend API](#backend-api)
- [Security](#security)
- [Deployment](#deployment)
- [Future Improvements](#future-improvements)
- [Author](#author)
- [License](#license)

---

## Overview

EcoSage is built around a simple idea: sustainable shopping should be convenient, transparent, and accessible.

Traditional e-commerce platforms primarily focus on product discovery, pricing, and purchasing. EcoSage extends that experience by incorporating sustainability-related product information into the customer journey.

Customers can explore products, review their sustainability details, manage their shopping preferences, complete secure purchases, access order invoices, and track the environmental information associated with their delivered purchases.

The platform is designed with three core principles:

- **Thoughtful Discovery:** Help customers discover products suited to their everyday needs.
- **Sustainability Awareness:** Make product materials, packaging, certifications, and Eco Scores more visible.
- **Seamless Shopping:** Provide a convenient and secure shopping experience from product discovery to order completion.

**Live application:** https://eco-sage.vercel.app/

---

## Key Features

### 1. Sustainable Product Discovery

- Browse a curated collection of sustainable products.
- Explore products through dedicated shopping and collection experiences.
- View product descriptions, images, pricing, categories, and availability.
- Search products using relevant product information.
- Discover featured products based on their Eco Scores.

### 2. Sustainability Information

EcoSage incorporates sustainability-related information into its product data.

Depending on the information available for a product, customers can explore:

- Eco Score.
- Product materials and descriptions.
- Packaging information.
- Recyclable and reusable packaging attributes.
- Sustainability certifications.
- Verification status for sustainability information.

This helps customers make more informed purchasing decisions.

### 3. Secure Customer Authentication

Powered by **Clerk**, EcoSage provides customer authentication and protected account experiences.

- Secure sign-in and registration.
- Authenticated customer sessions.
- Protected customer-specific features.
- Integration between Clerk identities and backend customer records.

### 4. Shopping Cart and Wishlist

Customers can manage their shopping preferences before purchasing.

**Shopping Cart**
- Add products to the cart.
- Manage selected products and quantities.
- Review the shopping cart before checkout.
- Continue to the existing checkout process.

**Wishlist**
- Save products for later.
- View saved products.
- Remove products from the wishlist.
- Access customer-specific wishlist data.

### 5. Secure Checkout and Online Payments

EcoSage integrates **Razorpay** to support online payments.

The checkout workflow includes:

1. Select products from the shopping cart.
2. Choose a saved delivery address.
3. Validate product availability and quantities.
4. Calculate the order amount using trusted backend product data.
5. Apply supported promotional codes.
6. Create a Razorpay payment order.
7. Complete payment through Razorpay.
8. Verify the payment and update the order.

Payment calculations and order creation are handled by the backend rather than relying on client-submitted prices.

### 6. Customer Profile and Address Management

Customers can maintain their personal account information and delivery addresses.

- Manage customer profile information.
- Save delivery addresses.
- Add Home, Work, or Other address types.
- Select a default delivery address.
- Update the default address.
- Remove saved addresses.

### 7. Order History and Order Details

Customers can access their previous purchases through their account.

Available order functionality includes:

- View order history.
- Search orders.
- Filter by order and payment status.
- Paginated order retrieval.
- Review purchased products and order information.
- Access invoice information for eligible paid orders.

### 8. Downloadable PDF Invoices

EcoSage includes a dedicated invoice generation system powered by **PDFKit**.

- Generate downloadable PDF invoices for paid orders.
- Assign unique invoice numbers.
- Store invoice information with the corresponding order.
- Include customer and delivery information.
- Display purchased products, quantities, prices, and totals.
- Include payment and order references.
- Apply EcoSage branding to invoice documents.

Invoices are generated through authenticated backend endpoints and are associated with the customer's own orders.

### 9. Verified Customer Reviews

EcoSage supports product reviews with purchase verification.

- View public product reviews.
- Submit ratings from 1 to 5 stars.
- Add review titles and comments.
- View average ratings and rating distributions.
- Check review eligibility.
- Restrict review submission to customers with paid and delivered purchases.
- Prevent duplicate reviews for the same product by a customer.

This helps make product feedback more trustworthy.

### 10. Eco Impact Dashboard

EcoSage provides customers with an Eco Impact experience based on their completed purchases.

The dashboard uses paid and delivered order information to summarize:

- Completed orders.
- Total purchased units.
- Unique products purchased.
- Total spending.
- Products with available Eco Scores.
- Products with verified sustainability details.
- Recent purchases.

An important part of this implementation is the use of sustainability snapshots stored with order items. This preserves the sustainability information associated with a purchase rather than automatically replacing historical purchase information with newer catalogue data.

### 11. Eco Calendar and Reminders

EcoSage includes an Eco Calendar experience to help customers organize sustainability-related activities and reminders.

The platform also incorporates location and email-related functionality to support a more connected sustainability experience.

### 12. AI-Powered Assistance

EcoSage includes an AI assistance experience to help customers interact with the platform and explore sustainability-related questions.

The frontend integrates Google's Generative AI SDK for AI-related functionality.

### 13. Location-Based Experiences

EcoSage incorporates location services and interactive maps using:

- Geoapify for location and geospatial services.
- OpenStreetMap for map data.
- Leaflet and React Leaflet for interactive map rendering.

### 14. Responsive User Experience

The application is designed to provide a consistent shopping experience across desktop, tablet, and mobile devices.

The interface uses a nature-inspired visual identity with forest-green, sage, ivory, and neutral tones.

---

## How EcoSage Works

The customer shopping journey follows this flow:

```text
             CUSTOMER
                 |
                 v
        Explore EcoSage
                 |
                 v
       Discover Products
                 |
                 v
       View Product Details
                 |
                 v
     Review Sustainability Data
                 |
                 v
          Add to Cart
                 |
                 v
       Customer Authentication
                 |
                 v
       Select Delivery Address
                 |
                 v
        Secure Checkout
                 |
                 v
       Razorpay Payment
                 |
                 v
       Payment Verification
                 |
                 v
          Order Created
                 |
                 v
       View Order History
                 |
                 v
       Download PDF Invoice
                 |
                 v
        Track Eco Impact
```

---

## Technology Stack

EcoSage uses a modern full-stack JavaScript and TypeScript architecture.

### Frontend

| Technology | Purpose |
|---|---|
| Next.js 15 | React framework and application routing |
| React 18 | Component-based user interface |
| TypeScript | Type safety and maintainability |
| Tailwind CSS | Utility-first styling |
| Radix UI | Accessible interface primitives |
| Lucide React | Icon system |
| Framer Motion | UI animations |
| React Leaflet | Interactive maps |
| Sonner | Toast notifications |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js 5 | Backend API framework |
| MongoDB | Application database |
| Mongoose | MongoDB object modelling |
| Clerk Backend SDK | Authentication token verification |
| Razorpay SDK | Payment processing |
| PDFKit | PDF invoice generation |
| CORS | Cross-origin request handling |

### Integrations and Services

| Service | Purpose |
|---|---|
| Clerk | Customer authentication |
| Razorpay | Online payments |
| Google Generative AI | AI-powered assistance |
| Geoapify | Location services |
| OpenStreetMap | Map data |
| Leaflet | Map rendering |
| Nodemailer | Email functionality |
| Vercel | Application deployment |

---

## Project Architecture

EcoSage is organized into a Next.js frontend and a dedicated Express.js backend.

```text
EcoSageProject/
│
├── app/
│   ├── api/
│   │   └── products/
│   ├── about/
│   ├── shop/
│   ├── cart/
│   ├── profile/
│   ├── orders/
│   └── ...
│
├── components/
│   ├── ui/
│   └── ...
│
├── context/
│   ├── cartContext.tsx
│   ├── wishlist-context.tsx
│   └── ...
│
├── hooks/
│
├── lib/
│
├── models/
│
├── public/
│
├── scripts/
│
├── utils/
│
├── ecosage-backend/
│   ├── config/
│   │
│   ├── middleware/
│   │   └── auth.js
│   │
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Order.js
│   │   ├── Product.js
│   │   ├── Wishlist.js
│   │   └── Review.js
│   │
│   ├── routes/
│   │   ├── customer.js
│   │   ├── payment.js
│   │   ├── orders.js
│   │   ├── invoices.js
│   │   ├── wishlist.js
│   │   ├── reviews.js
│   │   └── ecoImpact.js
│   │
│   ├── app.js
│   └── package.json
│
├── next.config.js
├── package.json
└── README.md
```

*Note: This is a high-level architectural overview, not an exhaustive listing of every project file.*

### Frontend Responsibilities

The Next.js application handles:

- Customer-facing pages and navigation.
- Product discovery and search.
- Cart and wishlist interactions.
- Customer account experiences.
- Checkout interface.
- AI assistance and calendar experiences.
- Product and sustainability information.

### Backend Responsibilities

The Express.js API handles:

- Customer profile and address management.
- Clerk token verification.
- Payment order creation and verification.
- Order history and retrieval.
- Invoice generation.
- Wishlist persistence.
- Product review validation.
- Customer Eco Impact calculations.

### Database

MongoDB stores application data using Mongoose models.

Core backend models include:

- Customer
- Product
- Order
- Wishlist
- Review

---

## Getting Started

Follow these instructions to run EcoSage locally.

### Prerequisites

Install the following:

- Node.js (LTS recommended).
- npm.
- MongoDB Atlas account or a local MongoDB instance.
- Clerk application credentials.
- Razorpay API credentials.
- Google Generative AI API key if using AI functionality.
- Geoapify API key if using location functionality.

### 1. Clone the Repository

```bash
git clone https://github.com/harshdhobi3108/EcoSageProject.git

cd EcoSageProject
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Configure Frontend Environment Variables

Create a `.env.local` file in the project root.

Add the required configuration:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key

MONGODB_URI=your_mongodb_connection_string

GOOGLE_GENAI_API_KEY=your_google_genai_api_key

NEXT_PUBLIC_GEOAPIFY_API_KEY=your_geoapify_api_key

NEXT_PUBLIC_API_URL=http://localhost:5000
```

Use the environment variable names required by the corresponding integration in your local configuration. Remove optional entries if the associated functionality is not being used.

### 4. Install Backend Dependencies

Open a separate terminal:

```bash
cd ecosage-backend

npm install
```

### 5. Configure Backend Environment Variables

Create a `.env` file inside `ecosage-backend/`.

```env
PORT=5000

FRONTEND_URL=http://localhost:3000

MONGODB_URI=your_mongodb_connection_string

CLERK_SECRET_KEY=your_clerk_secret_key

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

INVOICE_SELLER_NAME=EcoSage
INVOICE_SELLER_ADDRESS=Ahmedabad, Gujarat, India
INVOICE_SUPPORT_EMAIL=your_support_email
INVOICE_GSTIN=your_gstin
```

The invoice seller details are optional and have fallback values in the backend.

**Important:** Never commit `.env` or `.env.local` files, private API keys, database credentials, or payment secrets to GitHub.

### 6. Start the Backend

From the `ecosage-backend` directory:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

You can check the API health using:

```text
http://localhost:5000/api/health
```

### 7. Start the Frontend

Open another terminal in the project root:

```bash
npm run dev
```

The frontend runs at:

```text
http://localhost:3000
```

Open the application in your browser:

```text
http://localhost:3000
```

---

## Backend API

The backend exposes customer-facing API endpoints.

Base URL during local development:

```text
http://localhost:5000
```

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API status |
| GET | `/api/health` | Database health status |
| GET | `/api/customer/me` | Retrieve customer profile |
| POST | `/api/customer/me` | Create or update customer profile |
| POST | `/api/customer/addresses` | Add delivery address |
| PATCH | `/api/customer/addresses/:addressId/default` | Set default address |
| DELETE | `/api/customer/addresses/:addressId` | Remove address |
| POST | `/api/payment/create-order` | Create payment order |
| POST | `/api/payment/verify` | Verify payment |
| GET | `/api/orders` | Retrieve customer order history |
| GET | `/api/invoices/:orderId/pdf` | Download order invoice |
| GET | `/api/wishlist` | Retrieve wishlist |
| POST | `/api/wishlist` | Add product to wishlist |
| DELETE | `/api/wishlist/:productId` | Remove wishlist product |
| GET | `/api/reviews/:productId` | Retrieve product reviews |
| GET | `/api/reviews/:productId/me` | Check customer review eligibility |
| POST | `/api/reviews/:productId` | Submit product review |
| GET | `/api/eco-impact` | Retrieve customer Eco Impact |

Authenticated endpoints require a valid Clerk Bearer token.

The frontend also provides a Next.js product API route:

```text
GET /api/products
GET /api/products?q=search-term
```

---

## Security

Security and data integrity are important parts of the EcoSage architecture.

The application incorporates:

- Clerk-based customer authentication.
- Backend verification of authentication tokens.
- Customer-specific data access.
- Protected customer API endpoints.
- Server-side product and price validation during checkout.
- Razorpay payment verification.
- Order ownership checks for customer invoice access.
- Review eligibility checks against paid and delivered orders.
- Input validation for customer addresses and product reviews.
- Environment-based configuration for sensitive credentials.

Private credentials should always remain on the server and must never be exposed through public frontend variables.

---

## Deployment

EcoSage is deployed using Vercel.

| Component | Deployment |
|---|---|
| Frontend | Vercel |
| Backend API | Vercel |
| Database | MongoDB |

Live application:

**https://eco-sage.vercel.app/**

Backend API:

**https://ecosage-backend.vercel.app/**

For production deployment, configure the frontend and backend environment variables separately.

Make sure that:

1. The frontend points to the production backend API.
2. The backend allows the production frontend origin.
3. MongoDB credentials are configured securely.
4. Clerk production credentials are configured correctly.
5. Razorpay production credentials are used when accepting real payments.
6. All required environment variables are available in the deployment environment.

---

## Future Improvements

EcoSage is designed to evolve with additional customer-focused shopping experiences.

Potential improvements include:

- AI-powered visual product search.
- Advanced product recommendations.
- Product comparison.
- Real-time order tracking.
- Customer-friendly returns and refund workflows.
- Back-in-stock notifications.
- Price drop alerts.
- Eco rewards and loyalty points.
- Enhanced product reviews with customer photos.
- Personalized sustainability recommendations.
- Packaging recycling initiatives.

These are potential future enhancements and are not represented as currently implemented functionality.

---

## Author

**Harsh Dhobi**

Full-Stack Developer

- GitHub: [@harshdhobi3108](https://github.com/harshdhobi3108)
- Portfolio: [harshdhobi.vercel.app](https://harshdhobi.vercel.app/)

EcoSage was developed as a full-stack project focused on combining modern web technologies, customer-oriented e-commerce functionality, and sustainability awareness.

---

## License

This project is currently maintained as a personal development project.

No open-source license has been specified. All rights remain with the project author unless a license is added to the repository.

---

<p align="center">
  <strong>EcoSage</strong>
  <br />
  Conscious choices. Better living.
  <br />
  <a href="https://eco-sage.vercel.app/">Visit EcoSage</a>
</p>
