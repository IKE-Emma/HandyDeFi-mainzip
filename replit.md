# All-Work DeFi

## Overview

All-Work DeFi is a decentralized job marketplace built on Movement Network Bardock testnet that connects clients and freelancers for tech-based work. The platform features embedded wallet authentication via Privy, escrow-based payments with dual-confirmation, token staking requirements for service providers, and support for multiple cryptocurrencies (MOVE, USDC, WEUSD). The application bridges Web2 and Web3 users by hiding blockchain complexity behind familiar job marketplace UX patterns.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React with TypeScript for type safety and developer experience
- Vite as the build tool and development server with hot module replacement
- Wouter for lightweight client-side routing
- TanStack Query for server state management and caching

**UI Component System**
- Shadcn UI library with Radix UI primitives for accessible components
- Tailwind CSS v4 with custom design tokens for consistent theming
- Custom fonts: Space Grotesk, Inter, Sora, and Playfair Display for typography hierarchy
- Dark mode support with CSS custom properties

**State Management**
- Custom wallet context hook (`useWallet`) for blockchain connection state
- Local storage for wallet persistence across sessions
- React Context for global authentication and transaction state

### Backend Architecture

**Server Framework**
- Express.js REST API with TypeScript
- Dual-mode server setup: development (Vite middleware) and production (static file serving)
- Custom logging middleware for request tracking

**Database Layer**
- Drizzle ORM for type-safe database operations
- PostgreSQL via Neon serverless for scalable data storage
- Schema-first approach with shared types between client and server

**Data Models**
- Users (authentication, profiles, roles, staking balances)
- Jobs (escrow-linked postings with dual-confirmation status)
- Milestones (granular payment breakdowns)
- Messages (encrypted chat between parties)
- Job Documents (digital signatures, content hashing)
- Achievements (on-chain reputation pixels)
- Stakes (MOVE token lockup for service providers)

### Authentication System

**Privy Embedded Wallets**
- Email-based OTP authentication eliminating seed phrase management
- Deterministic address generation using SHA-256 hashing of email
- Movement Network compatible addresses (0x + 64 hex characters)
- Server-side OTP storage with 10-minute expiration
- Fallback to UI display when email service unavailable

**Alternative Wallet Support**
- Integration points for Razor, Nightly, and OKX wallets
- Wallet adapter pattern for Movement Network connections

### Blockchain Integration

**Movement Network Bardock Testnet**
- Smart contract interaction for escrow management
- Multi-token support: MOVE (native), USDC, WEUSD (stablecoins)
- Transaction confirmation UI with pending state management
- Explorer integration for on-chain verification

**Escrow Smart Contracts**
- Dual-confirmation pattern (client + freelancer both confirm completion)
- Milestone-based payment releases
- Dispute resolution mechanisms with admin intervention
- Automatic fund release when all milestones approved

**Staking System**
- 500 MOVE minimum requirement for service providers
- 12.5% APY calculation and display
- Unstaking with cooldown periods

### Payment & Token Flow

**Token Swapping**
- Real-time exchange rate display between MOVE, USDC, WEUSD
- Max balance quick-swap functionality
- Transaction preview before confirmation

**Escrow Flow**
1. Client posts job and funds escrow
2. Freelancer accepts (requires 500 MOVE staked)
3. Work completed with milestone submissions
4. Dual confirmation triggers payment release
5. Funds automatically transferred from escrow

### Messaging System

**Encrypted Communication**
- Conversation threading by job or user pair
- Read/unread status tracking
- Real-time message polling (not WebSocket to avoid complexity)

### Document Management

**Digital Signatures**
- Job agreement generation with content hashing
- Client and freelancer signature tracking
- On-chain proof of agreement via content hash
- Support for agreements, terms, and specifications

### Reputation & Achievements

**On-Chain Reputation**
- Pixel canvas visualization (100x100 grid)
- Color-coded by job rating (1-5 stars)
- Permanent achievement records per freelancer
- Visual portfolio of completed work

## External Dependencies

### Third-Party Services

**Privy** - Embedded wallet infrastructure and email authentication
- API key required: `VITE_PRIVY_APP_ID`
- Handles wallet creation and transaction signing
- Email delivery for OTP codes

**Neon Database** - Serverless PostgreSQL hosting
- Connection string: `DATABASE_URL`
- Drizzle ORM for schema management and migrations
- Auto-scaling based on usage

**Movement Network** - Layer 1 blockchain infrastructure
- Bardock testnet RPC endpoint
- Faucet for test MOVE tokens
- Explorer for transaction verification

### NPM Packages

**Core Framework**
- `react`, `react-dom` - UI library
- `express` - Server framework
- `vite` - Build tool and dev server
- `wouter` - Client-side routing

**Blockchain Interaction**
- `@aptos-labs/wallet-adapter-react` - Movement wallet connections
- `@aptos-labs/wallet-standard` - Wallet integration standard

**Database & API**
- `drizzle-orm` - Type-safe ORM
- `postgres` - PostgreSQL client
- `@tanstack/react-query` - Server state management

**UI Components**
- `@radix-ui/*` - Headless UI primitives (30+ component packages)
- `@headlessui/react` - Additional headless components
- `@heroicons/react` - Icon library
- `lucide-react` - Additional icon set
- `tailwindcss` - Utility-first CSS framework

**Forms & Validation**
- `react-hook-form` - Form state management
- `@hookform/resolvers` - Validation schema integration
- `zod` - TypeScript-first schema validation

**Utilities**
- `clsx`, `class-variance-authority` - Class name utilities
- `nanoid` - Unique ID generation
- `date-fns` - Date manipulation
- `leaflet`, `react-leaflet` - Map visualization for job locations

**Development Tools**
- `typescript` - Type checking
- `tsx` - TypeScript execution
- `esbuild` - Production bundling
- `@replit/*` - Replit-specific development plugins