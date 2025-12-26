# Development Environment Setup

## Production Deployment

### Live URLs
- **Frontend**: https://v0-ecommerceplatformspecifications-three.vercel.app/
- **Backend API**: https://backen.page.gd/api

## Quick Start

### Prerequisites
- Node.js 18+ 
- PHP 7.4+
- npm

### Installation

1. **Clone or download the project**

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Variables**
   
   The application uses the following production URLs:
   ```bash
   NEXT_PUBLIC_API_URL=https://backen.page.gd/api
   API_URL=https://backen.page.gd/api
   ```

## Running the Development Servers

### Option 1: Run Frontend Only (Recommended for Production)
```bash
npm run dev
# Frontend runs on configured port
```

### Option 2: Local Development with PHP Backend

**Terminal 1 - Frontend (Next.js)**
```bash
npm run dev
```

**Terminal 2 - Backend (PHP) - For Local Testing Only**
```bash
npm run dev:backend
```

Or manually (local testing only):
```bash
cd php-api
php -S 0.0.0.0:8000
```

## Project Structure

```
project-root/
├── app/                    # Next.js frontend pages
├── components/             # React components
├── lib/                    # Utilities (including api-client.ts)
├── php-api/                # PHP backend
│   ├── api/               # API endpoints
│   │   ├── auth/          # Authentication endpoints
│   │   ├── users/         # User management
│   │   ├── products/      # Product management
│   │   ├── orders/        # Order management
│   │   ├── messages/      # Messaging system
│   │   ├── support-tickets/ # Support tickets
│   │   └── analytics/     # Analytics
│   └── config/            # Database, auth, CORS config
├── scripts/               # SQL migration scripts
└── public/                # Static assets
```

## API Endpoints

All API endpoints are prefixed with `https://backen.page.gd/api`

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user

### Users
- `GET /users/list` - List all users
- `GET /users/detail` - Get user details
- `POST /users/block` - Block user
- `POST /users/unblock` - Unblock user
- `GET /users/block-status` - Check block status

### Products
- `GET /products/list` - List products
- `POST /products/create` - Create product
- `PUT /products/update` - Update product
- `DELETE /products/delete` - Delete product

### Orders
- `GET /orders/list` - List orders
- `POST /orders/create` - Create order
- `PUT /orders/update-status` - Update order status

### Messages
- `GET /messages/list` - List messages
- `POST /messages/send` - Send message

### Support Tickets
- `GET /support-tickets/list` - List tickets
- `POST /support-tickets/create` - Create ticket

### Analytics
- `GET /analytics/dashboard` - Dashboard metrics
- `GET /analytics/user-activity` - User activity
- `GET /analytics/product-performance` - Product performance

## Troubleshooting

### CORS Errors
- Verify the frontend URL matches: https://v0-ecommerceplatformspecifications-three.vercel.app
- Check backend URL is: https://backen.page.gd/api
- Verify CORS headers in `php-api/config/cors.php` include your domain

### Database Connection Issues
- Check PHP database config in `php-api/config/database.php`
- Verify environment variables are set correctly
- Ensure database credentials are properly configured on the hosting provider

## Building for Production

```bash
# Build frontend
npm run build

# Start production server
npm start
```

For production PHP backend, the application uses https://backen.page.gd which is hosted separately.
```

```bash file="" isHidden
