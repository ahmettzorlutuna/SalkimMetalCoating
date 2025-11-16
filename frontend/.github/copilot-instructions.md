# AI Copilot Instructions

## Project Overview

This is a **React + TypeScript + Vite** frontend application for an admin panel managing job/task entries with barcode scanning capabilities. The app features dark/light theme switching, role-based access control, and localStorage-based state management.

## Architecture & Data Flows

### Core Structure
- **Pages**: `src/pages/` - Three main pages accessed via React Router
  - `LoginPage.tsx`: Hardcoded credentials (admin/1234), theme toggle
  - `DashboardPage.tsx`: Main hub with sidebar navigation and card dashboard
  - `JobPage.tsx`: Job management with barcode filtering, add/complete/delete operations
- **Components**: `src/components/` - Reusable UI pieces (Navbar, JobDetailModal)
- **Context**: `ThemeContext.tsx` - Manages dark/light theme via React Context with localStorage persistence
- **Styling**: `src/pages/css/` + `src/components/` - Bootstrap 5 + custom CSS per component (co-located)

### Data Flow Patterns
1. **Authentication**: Simple localStorage check (`isLoggedIn` flag) in App routing
2. **Theme**: Global context with localStorage sync (key: `"theme"`)
3. **Jobs**: Local state in `JobPage.tsx` (hardcoded mock data), no backend integration
4. **Navigation**: React Router with private route protection in `App.tsx`

### Key Integration Points
- **Bootstrap Icons** (`react-bootstrap-icons`) for UI icons (Sun, MoonStars, etc.)
- **React Barcode** (`react-barcode`) for barcode generation from EAN-13 format
- **Bootstrap 5** imported globally in `main.tsx`
- **localStorage** used for: login state, theme preference, admin flag

## Development Workflows

### Build & Run
```bash
npm run dev        # Start Vite dev server with HMR
npm run build      # TypeScript compilation + Vite bundle
npm run lint       # Run ESLint checks
npm run preview    # Preview production build locally
```

### Key Commands
- Development requires Node.js with npm
- Vite config: `vite.config.ts` (minimal, uses default React plugin)
- TypeScript: Split tsconfig - `tsconfig.app.json` (source) + `tsconfig.node.json` (build tools)

## Code Conventions & Patterns

### Component Structure
- **Functional components** with hooks only (React 19+)
- **Props typing**: Define `type ComponentNameProps` above component
- **State management**: useState for local, Context API for global (theme only)
- **CSS co-location**: Each page/component has matching `.css` file in `css/` subdirectory

### Naming Conventions
- Turkish UI labels (e.g., "Çıkış Yap", "Giriş Yap", "İş Girişi")
- camelCase for JS variables/functions
- UPPERCASE for type definitions
- Descriptive state names: `showAddJob`, `selectedJob`, `newJob`

### TypeScript Patterns
- Inline type definitions: `type Job = { id: number; musteri: string; ... }`
- Props interfaces: `type DashboardPageProps = { ... }`
- Context typing: `type ThemeContextType = { theme: "dark" | "light"; ... }`
- Use `!` non-null assertion only for DOM elements (e.g., `getElementById()!`)

### Styling Patterns
- CSS variables for theming: `data-theme` attribute on `body` (light/dark)
- Bootstrap utility classes: `d-flex`, `vh-100`, `p-5`, `g-4`
- Custom CSS uses BEM-like naming: `.sidebar-container`, `.sidebar-header`, `.theme-btn`
- Filter applied for theme: `filter: theme === "light" ? "invert(1)" : "invert(0)"`

### Business Logic
- **EAN-13 Generation**: `generateEAN13(id)` pads ID to 12 digits, generates barcode string
- **Job Filtering**: Filters by barcode substring match against `filteredJobs`
- **Add Job**: Generates new ID from max existing, assigns defaults (today's date, product name A-Z mapping)
- **Admin Access**: Check via `localStorage.getItem("isAdmin") === "true"`

## Critical Files & Examples

| File | Purpose |
|------|---------|
| `src/App.tsx` | Router setup with private route guard |
| `src/ThemeContext.tsx` | Global theme context (exemplifies Context API pattern) |
| `src/pages/JobPage.tsx` | Main business logic: job CRUD, barcode filtering |
| `src/pages/DashboardPage.tsx` | Sidebar navigation, card layout pattern |
| `src/index.css` | Root CSS variables, global styles |
| `.eslintrc.config.js` | ESLint with React Hooks + TypeScript support |

## Common Tasks

### Adding a New Page
1. Create `src/pages/NewPage.tsx` as functional component
2. Create `src/pages/css/NewPage.css` with styles
3. Add route in `src/App.tsx` with auth guard if needed
4. Import and use `useTheme()` hook if theme support needed

### Adding a New Component
1. Create `src/components/ComponentName.tsx` with typed props
2. Create `src/components/ComponentName.css` if needed
3. Use Bootstrap utilities + custom CSS classes
4. Export as default

### Styling
- Prefer Bootstrap utility classes for layout/spacing
- Custom CSS for component-specific styling in co-located `.css` files
- Use CSS variables for theme-dependent colors (apply `data-theme` attribute via React)
- Test both dark and light themes when styling

## Linting & Quality
- ESLint enabled for `.ts` and `.tsx` files
- React Hooks rules enforced (`exhaustive-deps`, etc.)
- No type checking beyond TS compilation (rules not enabled for strict type checking)
- Run `npm run lint` before commits

## Future Considerations
- **No backend**: Currently all data is mock/localStorage. Real API integration would use axios (already installed)
- **State Management**: Consider Redux or Zustand if app grows beyond localStorage
- **Testing**: No test setup yet (pytest/Jest not configured)
- **Admin Panel**: Intended for admin users; role-based features check `isAdmin` localStorage flag
