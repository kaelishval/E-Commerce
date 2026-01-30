# E-Commerce Application

A full-stack e-commerce application built with Laravel 11 (backend) and Next.js 14 (frontend), featuring Stripe payment integration.

## Features

- **Authentication**: Role-based access control (Admin/Customer)
- **Product Catalog**: Search, pagination, product details
- **Shopping Cart**: Client-side cart with server validation
- **Checkout**: Stripe Checkout Sessions integration
- **Orders**: Order history and status tracking
- **Admin Dashboard**: Product and order management

## Tech Stack

**Backend:**
- Laravel 11
- Laravel Sanctum (API authentication)
- MySQL
- Stripe PHP SDK

**Frontend:**
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Zustand (state management)
- Stripe.js

---

## Setup Instructions

### Prerequisites

- PHP 8.2+
- Composer
- Node.js 18+
- MySQL 8.0+
- Stripe account

### 1. Backend Setup

```bash
cd backend

# Install dependencies
composer install

# Copy environment file
cp .env.example .env

# Generate application key
php artisan key:generate

# Configure database in .env
# DB_DATABASE=ecommerce
# DB_USERNAME=root
# DB_PASSWORD=

# Configure Stripe keys in .env
# STRIPE_KEY=pk_test_...
# STRIPE_SECRET=sk_test_...
# STRIPE_WEBHOOK_SECRET=whsec_...

# Run migrations
php artisan migrate

# Seed demo data (admin user, customer user, products)
php artisan db:seed

# Start the server
php artisan serve
```

The backend runs at `http://localhost:8000`

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env.local file
echo "NEXT_PUBLIC_API_URL=http://localhost:8000/api" > .env.local
echo "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_..." >> .env.local

# Start development server
npm run dev
```

The frontend runs at `http://localhost:3000`

### 3. Stripe Webhook Setup (Local Development)

Install the Stripe CLI:
```bash
# macOS
brew install stripe/stripe-cli/stripe

# Windows (scoop)
scoop install stripe
```

Forward webhooks to your local server:
```bash
stripe listen --forward-to localhost:8000/api/webhook/stripe
```

Copy the webhook signing secret and add it to your `.env`:
```
STRIPE_WEBHOOK_SECRET=whsec_...
```

---

## Demo Accounts

After seeding, these accounts are available:

| Role     | Email                | Password |
|----------|----------------------|----------|
| Admin    | admin@example.com    | password |
| Customer | customer@example.com | password |

---

## Database Schema

### users
| Column     | Type         | Description           |
|------------|--------------|-----------------------|
| id         | bigint       | Primary key           |
| name       | varchar(255) | User's full name      |
| email      | varchar(255) | Unique email          |
| password   | varchar(255) | Hashed password       |
| role       | enum         | 'admin' or 'customer' |
| created_at | timestamp    |                       |
| updated_at | timestamp    |                       |

### products
| Column      | Type         | Description              |
|-------------|--------------|--------------------------|
| id          | bigint       | Primary key              |
| name        | varchar(255) | Product name             |
| description | text         | Product description      |
| price       | int          | Price in cents           |
| stock_qty   | int          | Available inventory      |
| image_url   | varchar(255) | Product image URL        |
| is_active   | boolean      | Product visibility       |
| created_at  | timestamp    |                          |
| updated_at  | timestamp    |                          |

### orders
| Column            | Type         | Description                    |
|-------------------|--------------|--------------------------------|
| id                | bigint       | Primary key                    |
| user_id           | bigint       | Foreign key to users           |
| status            | enum         | pending/paid/canceled/failed   |
| total             | int          | Total amount in cents          |
| stripe_session_id | varchar(255) | Stripe Checkout Session ID     |
| payment_intent_id | varchar(255) | Stripe Payment Intent ID       |
| metadata          | json         | Additional order data          |
| created_at        | timestamp    |                                |
| updated_at        | timestamp    |                                |

### order_items
| Column     | Type   | Description              |
|------------|--------|--------------------------|
| id         | bigint | Primary key              |
| order_id   | bigint | Foreign key to orders    |
| product_id | bigint | Foreign key to products  |
| qty        | int    | Quantity ordered         |
| unit_price | int    | Price per unit in cents  |
| created_at | timestamp |                       |
| updated_at | timestamp |                       |

---

## API Routes

### Authentication

#### Register
```
POST /api/auth/register
```
Request:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "password_confirmation": "password123"
}
```
Response:
```json
{
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer"
  },
  "token": "1|abc123..."
}
```

#### Login
```
POST /api/auth/login
```
Request:
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```
Response:
```json
{
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer"
  },
  "token": "2|xyz789..."
}
```

#### Get Current User
```
GET /api/auth/user
Authorization: Bearer {token}
```
Response:
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "role": "customer"
}
```

#### Logout
```
POST /api/auth/logout
Authorization: Bearer {token}
```
Response:
```json
{
  "message": "Logged out"
}
```

---

### Products (Public)

#### List Products
```
GET /api/products?page=1&per_page=12&search=laptop
```
Response:
```json
{
  "data": [
    {
      "id": 1,
      "name": "Laptop Pro",
      "description": "High-performance laptop",
      "price": 99999,
      "price_formatted": "$999.99",
      "stock_qty": 10,
      "image_url": "https://...",
      "is_active": true
    }
  ],
  "meta": {
    "current_page": 1,
    "last_page": 3,
    "per_page": 12,
    "total": 30
  }
}
```

#### Get Product
```
GET /api/products/{id}
```
Response:
```json
{
  "data": {
    "id": 1,
    "name": "Laptop Pro",
    "description": "High-performance laptop",
    "price": 99999,
    "price_formatted": "$999.99",
    "stock_qty": 10,
    "image_url": "https://...",
    "is_active": true
  }
}
```

---

### Checkout (Authenticated)

#### Validate Cart
```
POST /api/checkout/validate
Authorization: Bearer {token}
```
Request:
```json
{
  "items": [
    { "product_id": 1, "qty": 2 },
    { "product_id": 3, "qty": 1 }
  ]
}
```
Response:
```json
{
  "valid": true,
  "items": [
    {
      "product_id": 1,
      "name": "Laptop Pro",
      "qty": 2,
      "unit_price": 99999,
      "available": 10
    }
  ],
  "total": 199998,
  "total_formatted": "$1,999.98"
}
```

#### Create Checkout Session
```
POST /api/checkout/session
Authorization: Bearer {token}
```
Request:
```json
{
  "items": [
    { "product_id": 1, "qty": 2 }
  ]
}
```
Response:
```json
{
  "session_id": "cs_test_...",
  "url": "https://checkout.stripe.com/..."
}
```

#### Get Session Status
```
GET /api/checkout/session/{session_id}
Authorization: Bearer {token}
```
Response:
```json
{
  "status": "complete",
  "order_id": 5,
  "order_status": "paid"
}
```

---

### Orders (Authenticated)

#### List My Orders
```
GET /api/orders?page=1
Authorization: Bearer {token}
```
Response:
```json
{
  "data": [
    {
      "id": 5,
      "status": "paid",
      "total": 199998,
      "total_formatted": "$1,999.98",
      "items_count": 1,
      "created_at": "2024-01-15T10:30:00Z"
    }
  ],
  "meta": {
    "current_page": 1,
    "last_page": 1,
    "total": 5
  }
}
```

#### Get Order Details
```
GET /api/orders/{id}
Authorization: Bearer {token}
```
Response:
```json
{
  "data": {
    "id": 5,
    "status": "paid",
    "total": 199998,
    "total_formatted": "$1,999.98",
    "created_at": "2024-01-15T10:30:00Z",
    "items": [
      {
        "id": 10,
        "qty": 2,
        "unit_price": 99999,
        "unit_price_formatted": "$999.99",
        "line_total": 199998,
        "line_total_formatted": "$1,999.98",
        "product": {
          "id": 1,
          "name": "Laptop Pro",
          "image_url": "https://..."
        }
      }
    ]
  }
}
```

---

### Admin: Products

#### List All Products (Admin)
```
GET /api/admin/products?page=1&search=laptop
Authorization: Bearer {admin_token}
```

#### Create Product
```
POST /api/admin/products
Authorization: Bearer {admin_token}
```
Request:
```json
{
  "name": "New Product",
  "description": "Product description",
  "price": 4999,
  "stock_qty": 100,
  "image_url": "https://...",
  "is_active": true
}
```

#### Update Product
```
PUT /api/admin/products/{id}
Authorization: Bearer {admin_token}
```
Request:
```json
{
  "name": "Updated Name",
  "price": 5999,
  "stock_qty": 50
}
```

#### Toggle Product Active Status
```
PATCH /api/admin/products/{id}/toggle-active
Authorization: Bearer {admin_token}
```

#### Delete Product
```
DELETE /api/admin/products/{id}
Authorization: Bearer {admin_token}
```

---

### Admin: Orders

#### List All Orders (Admin)
```
GET /api/admin/orders?page=1&status=paid
Authorization: Bearer {admin_token}
```

#### Get Order Details (Admin)
```
GET /api/admin/orders/{id}
Authorization: Bearer {admin_token}
```

#### Update Order Status
```
PATCH /api/admin/orders/{id}/status
Authorization: Bearer {admin_token}
```
Request:
```json
{
  "status": "paid"
}
```

---

## Project Structure

```
ecommerce-app/
├── backend/                 # Laravel API
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/
│   │   │   │   ├── Auth/
│   │   │   │   ├── Admin/
│   │   │   │   ├── CheckoutController.php
│   │   │   │   ├── OrderController.php
│   │   │   │   ├── ProductController.php
│   │   │   │   └── WebhookController.php
│   │   │   ├── Middleware/
│   │   │   └── Requests/
│   │   ├── Models/
│   │   └── Services/
│   ├── database/
│   │   ├── migrations/
│   │   └── seeders/
│   └── routes/
│       └── api.php
│
└── frontend/                # Next.js App
    └── src/
        ├── app/
        │   ├── admin/
        │   │   ├── orders/
        │   │   └── products/
        │   ├── cart/
        │   ├── checkout/
        │   ├── login/
        │   ├── orders/
        │   ├── products/
        │   └── register/
        ├── components/
        └── lib/
            ├── api.ts
            ├── store.ts
            └── stripe.ts
```

---

## Security Features

- **CSRF Protection**: Laravel's built-in CSRF protection
- **API Authentication**: Sanctum token-based authentication
- **Role-based Access**: Admin middleware for protected routes
- **Input Validation**: Form request validation on all endpoints
- **Atomic Transactions**: Database transactions for checkout/webhooks
- **Row Locking**: Prevents race conditions on stock updates
- **Webhook Verification**: Stripe signature verification

---

## License

MIT
