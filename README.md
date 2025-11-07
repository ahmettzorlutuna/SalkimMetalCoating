# SalkimBarkod
Simple Product Tracking Program (TypeScript + React + Node.js)

## Tech Stack

### Backend
- **TypeScript** - Type-safe backend development
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Sequelize** - ORM for PostgreSQL
- **PostgreSQL** - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing

### Frontend
- **TypeScript** - Type-safe frontend development
- **React 19** - UI library
- **Vite** - Build tool
- **React Router** - Routing
- **React Bootstrap** - UI components
- **Axios** - HTTP client

## Getting Started

### Prerequisites
- Node.js 18+ 
- PostgreSQL
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file with the following:
```
DB_NAME=your_database_name
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_HOST=localhost
DB_PORT=5432
API_PORT=3000
JWT_SECRET_KEY=your_secret_key
```

4. Run development server:
```bash
npm run dev
```

5. Build for production:
```bash
npm run build
npm start
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Run development server:
```bash
npm run dev
```

4. Build for production:
```bash
npm run build
```

## Project Structure

```
SalkimBarkod/
├── backend/
│   ├── controllers/     # Request handlers
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── middleware/      # Auth middleware
│   ├── db_config.ts     # Database configuration
│   ├── server.ts        # Entry point
│   └── tsconfig.json    # TypeScript config
├── frontend/
│   ├── src/
│   │   ├── api/         # API client
│   │   ├── components/  # React components
│   │   ├── context/     # Context providers
│   │   ├── hooks/       # Custom hooks
│   │   ├── pages/       # Page components
│   │   ├── App.tsx      # Main app component
│   │   └── main.tsx     # Entry point
│   ├── tsconfig.json    # TypeScript config
│   └── vite.config.ts   # Vite config
└── README.md
```

## Features
- User authentication and authorization
- Customer management
- Product type management
- Color management
- Job tracking with barcode
- Shipment management
- Dashboard with statistics
- Role-based access control (Admin/User)

## TypeScript Migration
This project was migrated from JavaScript to TypeScript in November 2025. See `TYPESCRIPT_MIGRATION.md` for details.

## License
ISC
