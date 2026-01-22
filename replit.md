# InkFlow - Digital Newsletter Platform

## Overview

InkFlow is a modern newsletter platform for independent writers to publish premium content, grow subscriber bases, and monetize their writing. The platform enables writers to create and publish newsletters, while readers can discover writers, subscribe to their content, and access a personalized feed of published newsletters.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state management and caching
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Build Tool**: Vite with React plugin and custom Replit integrations
- **Theme System**: Custom light/dark theme with CSS variables and ThemeProvider context

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **API Pattern**: RESTful API with JSON responses
- **Authentication**: Replit Auth integration using OpenID Connect with Passport.js
- **Session Management**: express-session with PostgreSQL session store (connect-pg-simple)

### Data Storage
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with drizzle-zod for schema validation
- **Schema Location**: `shared/schema.ts` for shared types between client and server
- **Migrations**: Drizzle Kit for database migrations (`migrations/` directory)

### Key Data Models
- **Users**: Core authentication table managed by Replit Auth
- **Sessions**: Session storage for authentication persistence
- **WriterProfiles**: Extended user profiles for writers with display name, bio, pricing
- **Newsletters**: Content published by writers with title, content, preview, and publish status
- **Subscriptions**: Connects subscribers to writers they follow

### Project Structure
```
├── client/           # React frontend application
│   ├── src/
│   │   ├── components/  # Reusable UI components (shadcn/ui)
│   │   ├── hooks/       # Custom React hooks
│   │   ├── lib/         # Utility functions and API client
│   │   └── pages/       # Page components
├── server/           # Express backend
│   ├── replit_integrations/  # Replit-specific auth setup
│   └── *.ts          # Server routes, storage, static serving
├── shared/           # Shared types and schemas
│   ├── schema.ts     # Drizzle database schema
│   └── models/       # Type definitions
└── migrations/       # Database migration files
```

### Authentication Flow
- Uses Replit's OpenID Connect (OIDC) provider
- Sessions stored in PostgreSQL for persistence
- Protected routes use `isAuthenticated` middleware
- User data synchronized to local database on login via `upsertUser`

### Build System
- Development: Vite dev server with HMR proxied through Express
- Production: Vite builds to `dist/public`, Express serves static files
- Server bundled with esbuild, selectively bundling dependencies for cold start optimization

## External Dependencies

### Database
- **PostgreSQL**: Primary database, connection via `DATABASE_URL` environment variable
- **connect-pg-simple**: PostgreSQL session store adapter

### Authentication
- **Replit Auth**: OIDC-based authentication (requires `ISSUER_URL`, `REPL_ID`, `SESSION_SECRET`)
- **Passport.js**: Authentication middleware with OpenID Client strategy

### UI Component Libraries
- **Radix UI**: Headless UI primitives for accessible components
- **shadcn/ui**: Pre-styled component library built on Radix
- **Lucide React**: Icon library
- **Embla Carousel**: Carousel component
- **cmdk**: Command palette component

### Utilities
- **Zod**: Runtime schema validation
- **date-fns**: Date manipulation
- **class-variance-authority**: CSS class composition for variants
- **tailwind-merge**: Intelligent Tailwind class merging

### Payment Processing (Configured but may need setup)
- **Stripe**: Payment processing (writer profiles have `stripeAccountId` field)

### Required Environment Variables
- `DATABASE_URL`: PostgreSQL connection string
- `SESSION_SECRET`: Secret for session encryption
- `REPL_ID`: Replit environment identifier (auto-set in Replit)
- `ISSUER_URL`: OIDC issuer URL (defaults to Replit's OIDC endpoint)

## Recent Changes (January 2026)

### Security Features
- **Draft Content Protection**: Unpublished newsletters return 404 for non-writers, preventing unauthorized access to draft content
- **Request Validation**: All create endpoints validate input using drizzle-zod insert schemas with pick() and extend() for proper schema derivation

### MVP Features Complete
- User authentication via Replit Auth (OIDC)
- Writer profile creation with display name, bio, and monthly subscription price
- Newsletter creation, editing, and publishing workflow
- Paywall system for premium content (subscribers see full content, others see preview)
- Simulated payment processing and email delivery for demonstration
- Explore page for discovering published newsletters
- Writer profile pages with newsletter archives