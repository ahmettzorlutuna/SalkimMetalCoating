# SalkimBarkod Frontend

React + TypeScript + Vite frontend application for the SalkimBarkod product tracking system.

## Tech Stack

- **React 19** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **React Bootstrap** - UI components
- **Axios** - HTTP client
- **Bootstrap 5** - CSS framework

## Development

```bash
# Install dependencies
npm install

# Start dev server (http://localhost:5173)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

## Project Structure

```
src/
├── api/              # API client configuration
│   └── api.ts        # Axios instance with auth interceptor
├── components/       # Reusable components
│   ├── LayoutComponent.tsx
│   ├── ProtectedRouteComponent.tsx
│   └── SidebardComponent.tsx
├── context/          # React Context
│   ├── AuthContext.ts
│   └── AuthProvider.tsx
├── hooks/            # Custom hooks
│   └── useAuth.ts
├── pages/            # Page components
│   ├── LoginPage.tsx
│   ├── DashboardPage.tsx
│   ├── CustomersPage.tsx
│   ├── ProductTypesPage.tsx
│   ├── ColorsPage.tsx
│   ├── JobsListPage.tsx
│   ├── NewJobPage.tsx
│   ├── ShipmentsListPage.tsx
│   ├── NewShipmentPage.tsx
│   └── UsersPage.tsx
├── App.tsx           # Main app component with routes
├── main.tsx          # Application entry point
└── index.css         # Global styles
```

## Features

### User Features
- Job entry (product receiving)
- Job listing
- Shipment creation
- Shipment listing
- Dashboard with statistics

### Admin Features
- All user features
- Customer management (CRUD)
- Product type management (CRUD)
- Color management (CRUD)
- User management

## Authentication

The app uses JWT-based authentication. Tokens are stored in localStorage and automatically included in API requests via Axios interceptors.

## API Integration

API base URL: `http://localhost:3000/api`

All API calls are made through the configured Axios instance in `src/api/api.ts`.

## TypeScript

This project uses TypeScript with strict mode enabled. All components, hooks, and utilities are fully typed.

## Environment

Make sure the backend API is running on `http://localhost:3000` before starting the frontend development server.
