# SnowAngel - Accessibility-First Snow Removal Marketplace

## Overview

SnowAngel is a community-driven marketplace that connects people who need snow removal services with helpful neighbors willing to shovel. The platform emphasizes accessibility, enabling elderly or mobility-impaired individuals to request help while providing earning opportunities for local helpers.

The application is built as a full-stack TypeScript project with a React frontend and Express backend, using an in-memory storage system that can be migrated to PostgreSQL.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom icy/snow theme and CSS variables for theming
- **Animations**: Framer Motion for smooth transitions and micro-interactions
- **Build Tool**: Vite with hot module replacement

### Backend Architecture
- **Framework**: Express 5 on Node.js
- **API Design**: RESTful JSON API with `/api` prefix
- **Authentication**: Simple email/password (demo implementation without hashing)
- **Validation**: Zod schemas with drizzle-zod for type-safe validation

### Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts` contains all table definitions
- **Current Storage**: In-memory storage (`MemStorage` class) with demo seed data
- **Database Ready**: Drizzle config points to `DATABASE_URL` for PostgreSQL migration
- **Key Entities**: Users (requesters/helpers) and Jobs (snow removal requests)

### Project Structure
```
├── client/           # React frontend
│   └── src/
│       ├── components/   # UI components (job cards, forms, modals)
│       ├── pages/        # Route pages
│       ├── hooks/        # Custom React hooks
│       └── lib/          # Utilities and query client
├── server/           # Express backend
│   ├── routes.ts     # API endpoint definitions
│   ├── storage.ts    # Data access layer
│   └── vite.ts       # Development server integration
├── shared/           # Shared code between client/server
│   └── schema.ts     # Drizzle schema and Zod types
└── migrations/       # Drizzle database migrations
```

### Key Design Patterns
- **Shared Types**: Schema definitions in `shared/` provide type safety across frontend and backend
- **Path Aliases**: `@/` maps to client/src, `@shared/` maps to shared/
- **API Client**: Centralized fetch wrapper in `queryClient.ts` with error handling
- **Component Composition**: shadcn/ui patterns with Radix primitives for accessibility

## External Dependencies

### UI Framework
- **Radix UI**: Complete suite of accessible, unstyled components
- **shadcn/ui**: Pre-built component implementations using Radix
- **Tailwind CSS**: Utility-first CSS with custom theme configuration

### Database & ORM
- **Drizzle ORM**: Type-safe SQL query builder
- **PostgreSQL**: Target database (configured via `DATABASE_URL`)
- **connect-pg-simple**: PostgreSQL session store (available for session management)

### State & Data Fetching
- **TanStack React Query**: Server state management and caching
- **Zod**: Runtime type validation for API requests

### Animation & UX
- **Framer Motion**: Declarative animations and gestures
- **Lucide React**: Icon library

### Development Tools
- **Vite**: Frontend build tool with HMR
- **esbuild**: Server bundling for production
- **tsx**: TypeScript execution for development