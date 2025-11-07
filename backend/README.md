# SalkimBarkod Backend

TypeScript + Node.js + Express + PostgreSQL backend API for the SalkimBarkod product tracking system.

## Tech Stack

- **TypeScript** - Type-safe backend development
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Sequelize** - ORM for PostgreSQL
- **PostgreSQL** - Database
- **JWT** - JSON Web Token authentication
- **bcryptjs** - Password hashing

## Getting Started

### Prerequisites

- Node.js 18 or higher
- PostgreSQL database
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the backend directory:
```env
DB_NAME=your_database_name
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_HOST=localhost
DB_PORT=5432
API_PORT=3000
JWT_SECRET_KEY=your_secret_key_here
```

3. Make sure PostgreSQL is running and the database exists.

### Development

Run the development server with hot reload:
```bash
npm run dev
```

The server will start on `http://localhost:3000`

### Production

Build TypeScript to JavaScript:
```bash
npm run build
```

Start the production server:
```bash
npm start
```

### Linting

Check code quality:
```bash
npm run lint
```

## Project Structure

```
backend/
├── controllers/          # Request handlers
│   ├── auth.controller.ts
│   ├── customer.controller.ts
│   ├── productType.controller.ts
│   ├── color.controller.ts
│   ├── job.controller.ts
│   ├── shipment.controller.ts
│   └── dashboard.controller.ts
├── models/              # Sequelize models
│   ├── user.model.ts
│   ├── customer.model.ts
│   ├── productType.model.ts
│   ├── color.model.ts
│   ├── job.model.ts
│   ├── shipment.model.ts
│   └── index.ts
├── routes/              # API routes
│   ├── auth.routes.ts
│   ├── customer.routes.ts
│   ├── productType.routes.ts
│   ├── color.routes.ts
│   ├── job.routes.ts
│   ├── shipment.routes.ts
│   └── dashboard.routes.ts
├── middleware/          # Custom middleware
│   └── auth.middleware.ts
├── db_config.ts         # Database connection
├── server.ts            # Application entry point
├── tsconfig.json        # TypeScript configuration
└── package.json         # Dependencies and scripts
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - Register new user (Admin only)

### Customers
- `GET /api/customers` - Get all customers
- `POST /api/customers` - Create customer (Admin)
- `PUT /api/customers/:id` - Update customer (Admin)
- `DELETE /api/customers/:id` - Delete customer (Admin)

### Product Types
- `GET /api/product-types` - Get all product types
- `POST /api/product-types` - Create product type (Admin)
- `PUT /api/product-types/:id` - Update product type (Admin)
- `DELETE /api/product-types/:id` - Delete product type (Admin)

### Colors
- `GET /api/colors` - Get all colors
- `POST /api/colors` - Create color (Admin)
- `PUT /api/colors/:id` - Update color (Admin)
- `DELETE /api/colors/:id` - Delete color (Admin)

### Jobs
- `GET /api/jobs` - Get all jobs
- `POST /api/jobs` - Create new job

### Shipments
- `GET /api/shipments` - Get all shipments
- `POST /api/shipments` - Create new shipment

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-token>
```

## Database Models

### User
- id, username, password_hash, role

### Customer
- id, name, contact_info, created_by_user_id

### ProductType
- id, name, description, created_by_user_id

### Color
- id, name, code, created_by_user_id

### Job
- id, job_barcode, customer_id, product_type_id, color_id, quantity_received, received_date, location, status, created_by_user_id

### Shipment
- id, job_id, quantity_shipped, shipped_date, shipped_by_user_id

## TypeScript

This project is written in TypeScript with strict mode enabled. All models, controllers, and middleware are fully typed.

## Error Handling

The API returns consistent error responses:
```json
{
  "message": "Error description",
  "error": "Detailed error message (in development)"
}
```

## CORS

CORS is enabled for all origins in development. Configure for production as needed.
